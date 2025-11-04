import "react-native-get-random-values";
import React, { useEffect, useState, useRef, useMemo } from 'react';
import { View, FlatList, StyleSheet, KeyboardAvoidingView, Platform, Text, ActivityIndicator, Alert, Image, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { MessageBubble } from '../../components/MessageBubble';
import { ChatInput } from '../../components/ChatInput';
import { db, auth } from '../../firebaseConfig';
import { supabase } from '../../config/supabaseConfig';
import { CallManagerProvider, useCallManager } from '../../components/CallManager';
import { CallScreen } from '../../components/CallScreen';
import { IncomingCallModal } from '../../components/IncomingCallModal';
import { doc, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, updateDoc, writeBatch, setDoc } from 'firebase/firestore';
import * as SecureStore from 'expo-secure-store';
import nacl from 'tweetnacl';
import { Base64 } from 'js-base64';
import { Message } from '../../types';
import * as FileSystem from 'expo-file-system';
import { useUserProfile, UserProfile } from '../../hooks/useUserProfile';
import { useTheme } from '../../hooks/useTheme';

interface PickerResultAsset { uri: string; name: string; mimeType?: string; size?: number; }
const getChatDocId = (uid1: string, uid2: string) => [uid1, uid2].sort().join('_');

const ChatScreenContent: React.FC = () => {
  const flatListRef = useRef<FlatList>(null);
  const { chatId: theirUid } = useLocalSearchParams<{ chatId: string }>();
  const myUid = auth.currentUser?.uid;
  const { mySecretKey, theirPublicKey } = useCallManager();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { colors } = useTheme();

  useEffect(() => {
    if (!myUid || !theirUid) { setIsLoading(false); return; }
    const chatDocId = getChatDocId(myUid, theirUid);
    const messagesRef = collection(db, 'chats', chatDocId, 'messages');
    const messagesQuery = query(messagesRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(messagesQuery, (querySnapshot) => {
      const fetchedMessages: Message[] = [];
      const batch = writeBatch(db);
      let hasUpdates = false;
      querySnapshot.forEach(doc => {
        const data = doc.data();
        if (data.from === theirUid && data.status !== 'read') {
          batch.update(doc.ref, { status: 'read' });
          hasUpdates = true;
        }
        fetchedMessages.push({ id: doc.id, ...data, timestamp: data.timestamp?.toDate() || new Date() } as Message);
      });
      if (hasUpdates) batch.commit().catch(e => console.error("Batch commit failed:", e));
      setMessages(fetchedMessages);
      setIsLoading(false);
    }, (e) => { console.error("Failed to setup chat:", e); setIsLoading(false); });
    return () => unsubscribe();
  }, [theirUid, myUid, mySecretKey, theirPublicKey]);

  const handleSend = async (text: string) => {
    if (!mySecretKey || !theirPublicKey || !myUid || !theirUid) return;
    const nonce = nacl.randomBytes(nacl.box.nonceLength);
    const messageBytes = new TextEncoder().encode(text);
    const encryptedForReceiver = nacl.box(messageBytes, nonce, theirPublicKey, mySecretKey);
    const encryptedForSender = nacl.box(messageBytes, nonce, theirPublicKey, mySecretKey);
    const chatDocId = getChatDocId(myUid, theirUid);

    const batch = writeBatch(db);
    const chatDocRef = doc(db, 'chats', chatDocId);
    batch.set(chatDocRef, { 
      participants: [myUid, theirUid],
      lastUpdatedAt: serverTimestamp(),
    }, { merge: true });

    const messageRef = doc(collection(db, 'chats', chatDocId, 'messages'));
    batch.set(messageRef, {
      from: myUid, to: theirUid, type: 'text',
      encryptedForSender: Base64.fromUint8Array(encryptedForSender),
      encryptedForReceiver: Base64.fromUint8Array(encryptedForReceiver),
      nonce: Base64.fromUint8Array(nonce),
      timestamp: serverTimestamp(), status: 'sent',
    });

    await batch.commit();
  };

  const handleSendFile = async (file: PickerResultAsset) => {
    if (!mySecretKey || !theirPublicKey || !myUid || !theirUid) return;
    try {
      Alert.alert('Encrypting & Uploading', 'Please wait...');
      const base64Content = await FileSystem.readAsStringAsync(file.uri, { encoding: FileSystem.EncodingType.Base64 });
      const fileBytes = Base64.toUint8Array(base64Content);
      const fileNonce = nacl.randomBytes(nacl.box.nonceLength);
      const encryptedFileBytes = nacl.box(fileBytes, fileNonce, theirPublicKey, mySecretKey);
      const encryptedFilePath = `e2ee-files/${Date.now()}-${file.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage.from('uploads').upload(encryptedFilePath, encryptedFileBytes, { contentType: file.mimeType || 'application/octet-stream' });
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('uploads').getPublicUrl(uploadData.path);
      const payload = JSON.stringify({ fileUrl: publicUrl, fileName: file.name, fileSize: file.size, mimeType: file.mimeType, fileNonce: Base64.fromUint8Array(fileNonce) });
      const messageNonce = nacl.randomBytes(nacl.box.nonceLength);
      const payloadBytes = new TextEncoder().encode(payload);
      const encryptedForReceiver = nacl.box(payloadBytes, messageNonce, theirPublicKey, mySecretKey);
      const encryptedForSender = nacl.box(payloadBytes, messageNonce, theirPublicKey, mySecretKey);
      const messageType = file.mimeType?.startsWith('image/') ? 'image' : 'file';
      const chatDocId = getChatDocId(myUid, theirUid);
      
      const batch = writeBatch(db);
      const chatDocRef = doc(db, 'chats', chatDocId);
      batch.set(chatDocRef, { participants: [myUid, theirUid], lastUpdatedAt: serverTimestamp() }, { merge: true });
      
      const messageRef = doc(collection(db, 'chats', chatDocId, 'messages'));
      batch.set(messageRef, {
        from: myUid, to: theirUid, type: messageType,
        encryptedForSender: Base64.fromUint8Array(encryptedForSender),
        encryptedForReceiver: Base64.fromUint8Array(encryptedForReceiver),
        nonce: Base64.fromUint8Array(messageNonce),
        timestamp: serverTimestamp(), status: 'sent',
      });

      await batch.commit();

    } catch (error: any) { console.error('File send error:', error); Alert.alert('Send Failed', error.message || 'Failed to send the file.'); }
  };

  if (isLoading) return <ActivityIndicator style={styles.center} size="large" color={colors.primary} />;
  if (!mySecretKey || !theirPublicKey) return <View style={styles.center}><Text style={{ color: colors.textSecondary }}>Could not establish secure connection.</Text></View>;

  return (
    <KeyboardAvoidingView style={[styles.chatContainer, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={90}>
      <FlatList ref={flatListRef} data={messages} keyExtractor={(item) => item.id} renderItem={({ item }) => <MessageBubble message={item} mySecretKey={mySecretKey} theirPublicKey={theirPublicKey} />} style={styles.messagesList} onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })} onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })} />
      <ChatInput onSend={handleSend} onSendFile={handleSendFile} chatId={theirUid!} />
    </KeyboardAvoidingView>
  );
};

const ChatHeader = ({ profile }: { profile: UserProfile | null }) => {
  const router = useRouter();
  const { colors } = useTheme();

  const formattedName = useMemo(() => {
    if (!profile) return 'Loading...';
    if (profile.displayName) {
      return `${profile.email} (${profile.displayName})`;
    }
    return profile.email || '...';
  }, [profile]);
  
  return (
    <View style={styles.headerContent}>
       <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <MaterialIcons name="arrow-back" size={24} color={colors.text} />
      </TouchableOpacity>
      <Image source={{ uri: profile?.avatar }} style={styles.headerAvatar} />
      <View>
        <Text style={[styles.headerName, { color: colors.text }]} numberOfLines={1}>{formattedName}</Text>
      </View>
    </View>
  );
};

export default function ChatScreenWrapper() {
  const { chatId: theirUid } = useLocalSearchParams<{ chatId: string }>();
  const myUid = auth.currentUser?.uid;
  const userProfile = useUserProfile(theirUid);
  const { colors } = useTheme();

  return (
    <CallManagerProvider myUid={myUid} theirUid={theirUid}>
      <Stack.Screen 
        options={{ 
          headerTitle: () => <ChatHeader profile={userProfile} />, 
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerBackVisible: false,
        }} 
      />
      <CallManagerConsumer />
    </CallManagerProvider>
  );
}

const CallManagerConsumer: React.FC = () => {
  const { currentCall } = useCallManager();
  return (<>
    {!currentCall && <ChatScreenContent />}
    {currentCall && <CallScreen />}
    <IncomingCallModal />
  </>);
};

const styles = StyleSheet.create({ 
  chatContainer: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' }, 
  messagesList: { flex: 1 },
  headerContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  backButton: { marginRight: 10 },
  headerAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.3)' },
  headerName: { fontSize: 17, fontWeight: 'bold', marginLeft: 10 },
});
