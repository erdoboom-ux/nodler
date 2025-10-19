import "react-native-get-random-values";
import React, { useEffect, useState, useRef } from 'react';
import { View, FlatList, StyleSheet, KeyboardAvoidingView, Platform, Text, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { MessageBubble } from '../../components/MessageBubble';
import { GroupChatInput } from '../../components/group/GroupChatInput';
import { db, auth } from '../../firebaseConfig';
import { doc, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, getDoc, Timestamp } from 'firebase/firestore';
import * as SecureStore from 'expo-secure-store';
import nacl from 'tweetnacl';
import { Base64 } from 'js-base64';
import { Message } from '../../types';
import { useTheme } from '../../hooks/useTheme';
import { CallManagerProvider } from '../../components/CallManager';
import { GroupDetails } from '../../types';
import { GroupCallButton } from '../../components/group/GroupCallButton';
import { useVideoCall } from '../../context/VideoCallContext'; // IMPORT THE NEW HOOK

const GroupChatScreenContent: React.FC = () => {
  const flatListRef = useRef<FlatList>(null);
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const myUid = auth.currentUser?.uid;
  const router = useRouter();
  const { joinCall } = useVideoCall(); // USE THE NEW HOOK

  const [messages, setMessages] = useState<Message[]>([]);
  const [groupSecretKey, setGroupSecretKey] = useState<Uint8Array | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isJoiningCall, setIsJoiningCall] = useState(false);
  const { colors } = useTheme();

  useEffect(() => {
    if (!groupId || !myUid) return;
    const fetchGroupInfo = async () => {
      try {
        const myKeyDocRef = doc(db, 'groups', groupId, 'members', myUid);
        const myKeyDocSnap = await getDoc(myKeyDocRef);
        if (!myKeyDocSnap.exists()) throw new Error("Not a member of this group or key not found.");
        const { encryptedKey, createdBy } = myKeyDocSnap.data();

        const myMainSecretKeyB64 = await SecureStore.getItemAsync(myUid);
        if (!myMainSecretKeyB64) throw new Error("Your main secret key is missing.");
        const myMainSecretKey = Base64.toUint8Array(myMainSecretKeyB64);
        
        const creatorDoc = await getDoc(doc(db, 'users', createdBy));
        if (!creatorDoc.exists()) throw new Error("Group creator's public key not found.");
        const creatorPublicKey = Base64.toUint8Array(creatorDoc.data().publicKey);

        const nonce = Base64.toUint8Array(encryptedKey.nonce);
        const ciphertext = Base64.toUint8Array(encryptedKey.key);
        
        const decryptedKey = nacl.box.open(ciphertext, nonce, creatorPublicKey, myMainSecretKey);
        if (!decryptedKey) throw new Error("Failed to decrypt group key.");
        setGroupSecretKey(decryptedKey);

      } catch (error: any) {
        console.error("Error setting up group chat:", error);
        Alert.alert("Setup Failed", error.message);
      }
    };
    fetchGroupInfo();
  }, [groupId, myUid]);

  useEffect(() => {
    if (!groupId || !groupSecretKey) {
      setIsLoading(false);
      return;
    };

    const messagesRef = collection(db, 'groups', groupId, 'messages');
    const messagesQuery = query(messagesRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(messagesQuery, (querySnapshot) => {
      const now = new Date();
      const fetchedMessages: Message[] = querySnapshot.docs
        .map(doc => {
          const data = doc.data();
          return { id: doc.id, ...data, timestamp: data.timestamp?.toDate() || new Date() } as Message;
        })
        .filter(msg => {
          if (msg.type === 'call' && msg.expiresAt) {
            const expiryDate = (msg.expiresAt as Timestamp).toDate();
            return expiryDate > now;
          }
          return true;
        });
      setMessages(fetchedMessages);
      setIsLoading(false);
    }, (e) => {
      console.error("Failed to listen for group messages:", e);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [groupId, groupSecretKey]);

  const handleSend = async (text: string) => {
    if (!groupSecretKey || !myUid || !groupId) return;
    const nonce = nacl.randomBytes(nacl.secretbox.nonceLength);
    const messageBytes = new TextEncoder().encode(text);
    const encryptedMessage = nacl.secretbox(messageBytes, nonce, groupSecretKey);

    await addDoc(collection(db, 'groups', groupId, 'messages'), {
      from: myUid,
      to: groupId,
      type: 'text',
      encryptedMessage: Base64.fromUint8Array(encryptedMessage),
      nonce: Base64.fromUint8Array(nonce),
      timestamp: serverTimestamp(),
      status: 'sent',
    });
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.textSecondary, marginTop: 10 }}>Setting up secure group...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={[styles.chatContainer, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={90}>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          if (item.type === 'call' && item.meetingId) {
            return (
              <TouchableOpacity
                onPress={() => {
                  if (isJoiningCall || !groupId) return;
                  setIsJoiningCall(true);
                  joinCall(item.meetingId!, groupId);
                  setTimeout(() => setIsJoiningCall(false), 2000);
                }}
                disabled={isJoiningCall}
                style={styles.callMessageContainer}
              >
                <View style={[styles.callMessage, { backgroundColor: colors.surface, opacity: isJoiningCall ? 0.6 : 1 }]}>
                  <MaterialIcons name={item.callType === 'audio' ? "call" : "videocam"} size={24} color={colors.primary} />
                  <Text style={[styles.callMessageText, { color: colors.text }]}>{item.message}</Text>
                </View>
              </TouchableOpacity>
            );
          }

          return (
            <MessageBubble
              message={item}
              mySecretKey={null}
              groupSecretKey={groupSecretKey}
              isGroup={true}
            />
          );
        }}
        style={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />
      <GroupChatInput onSend={handleSend} groupId={groupId!} />
    </KeyboardAvoidingView>
  );
};

const GroupHeader = ({ details }: { details: GroupDetails | null }) => {
  const router = useRouter();
  const { colors } = useTheme();

  const navigateToInfo = () => {
    if (details?.id) {
        router.push(`/group/info/${details.id}`);
    }
  };

  return (
    <View style={styles.headerContainer}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <MaterialIcons name="arrow-back" size={24} color={colors.text} />
      </TouchableOpacity>
      <TouchableOpacity onPress={navigateToInfo} style={styles.headerContent}>
          <View style={[styles.headerAvatar, { backgroundColor: colors.border }]}>
              <Text style={[styles.headerAvatarText, { color: colors.text }]}>
                  {details?.name?.charAt(0).toUpperCase() || '?'}
              </Text>
          </View>
          <View>
            <Text style={[styles.headerName, { color: colors.text }]} numberOfLines={1}>
              {details?.name || 'Loading group...'}
            </Text>
          </View>
      </TouchableOpacity>
      {details?.id && <GroupCallButton groupId={details.id} />}
    </View>
  );
};

export default function GroupChatScreenWrapper() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const myUid = auth.currentUser?.uid;
  const { colors } = useTheme();
  const [groupDetails, setGroupDetails] = useState<GroupDetails | null>(null);

  useEffect(() => {
    if (!groupId) return;
    const unsub = onSnapshot(doc(db, 'groups', groupId), (snap) => {
      if(snap.exists()) setGroupDetails({id: snap.id, ...snap.data()} as GroupDetails);
    });
    return () => unsub();
  }, [groupId]);

  return (
    <CallManagerProvider myUid={myUid} theirUid={null}>
      <Stack.Screen options={{ headerTitle: () => <GroupHeader details={groupDetails} />, headerBackVisible: false, headerStyle: { backgroundColor: colors.background } }} />
      <GroupChatScreenContent />
    </CallManagerProvider>
  );
}

const styles = StyleSheet.create({
  chatContainer: { flex: 1 },
  messagesList: { flex: 1 },
  headerContainer: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  headerContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  backButton: { marginRight: 10, padding: 5 },
  headerAvatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerAvatarText: { fontSize: 18, fontWeight: 'bold' },
  headerName: { fontSize: 17, fontWeight: 'bold', marginLeft: 10 },
  callMessageContainer: { alignItems: 'center', marginVertical: 10 },
  callMessage: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 20, gap: 8 },
  callMessageText: { fontSize: 14, fontWeight: '500' },
});
