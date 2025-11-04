import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert, SafeAreaView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useChatStore } from '../../store/chatStore';
import { ChatListItem } from '../../components/ChatListItem';
import { db, auth } from '../../firebaseConfig';
import { collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { useAIBot } from '../../hooks/useAIBot';
import { AIBotFloatingButton } from '../../components/AIBotFloatingButton';
import { AIBotModal } from '../../components/AIBotModal';
import { useNotes } from '../../hooks/useNotes';
import { NotesFloatingButton } from '../../components/notes/NotesFloatingButton';
import { NotesModal } from '../../components/notes/NotesModal';
import { useStatus } from '../../hooks/useStatus';
import { StatusFloatingButton } from '../../components/status/StatusFloatingButton';
import { StatusModal } from '../../components/status/StatusModal';
import { useFeed } from '../../hooks/useFeed';
import { FeedFloatingButton } from '../../components/feed/FeedFloatingButton';
import { FeedModal } from '../../components/feed/FeedModal';
import { useTheme } from '../../hooks/useTheme';
import { useChatSearchStore } from '../../store/chatSearchStore';
import { CreateGroupButton } from '../../components/CreateGroupButton';
import { Chat } from '../../types';
import { useCreateGroup } from '../../hooks/useCreateGroup';
import { CreateGroupModal } from '../../components/CreateGroupModal';

const SearchResultItem = ({ item, onAdd }: { item: any, onAdd: (item: any) => void }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.userItem, { borderBottomColor: colors.border }]}>
      <Text style={styles.avatar}>👩‍💻</Text>
      <View style={styles.userInfo}><Text style={[styles.userName, { color: colors.text }]}>{item.email}</Text></View>
      <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.primary }]} onPress={() => onAdd(item)}>
        <Ionicons name="add" size={24} color={colors.background} />
      </TouchableOpacity>
    </View>
  );
};

export default function ChatListScreen() {
  const router = useRouter();
  const { chats: oneOnOneChats, addChat, syncOrUpdateChats } = useChatStore();
  const { colors } = useTheme();
  const { searchText } = useChatSearchStore();
  
  const [searchEmail, setSearchEmail] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [groupChats, setGroupChats] = useState<Chat[]>([]);

  const { isAIBotVisible, showAIBot, hideAIBot, aiService } = useAIBot();
  const { isNotesVisible, showNotes, hideNotes, notesService } = useNotes();
  const { isStatusVisible, showStatus, hideStatus, statusService } = useStatus();
  const { isVisible: isFeedVisible, show: showFeed, hide: hideFeed } = useFeed();
  const { isCreateGroupVisible, showCreateGroup, hideCreateGroup } = useCreateGroup();

  const handleGroupCreated = (groupId: string) => {
    hideCreateGroup();
    router.push(`/group/${groupId}`);
  };

  useEffect(() => {
    const myUid = auth.currentUser?.uid;
    if (!myUid) return;

    // Listener for Group Chats
    const groupsQuery = query(collection(db, 'groups'), where('members', 'array-contains', myUid));
    const unsubscribeGroups = onSnapshot(groupsQuery, (querySnapshot) => {
      const fetchedGroups: Chat[] = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          contactName: data.name || '(Unnamed Group)',
          avatar: data.avatar,
          lastMessage: 'Group Chat',
          timestamp: data.createdAt?.toDate() || new Date(),
          unreadCount: 0,
          messages: [],
          isGroup: true,
        };
      });
      setGroupChats(fetchedGroups);
    });

    // Listener for One-on-One Chats
    const oneOnOneQuery = query(collection(db, 'chats'), where('participants', 'array-contains', myUid));
    const unsubscribeOneOnOne = onSnapshot(oneOnOneQuery, (querySnapshot) => {
      const fetchedChats: Chat[] = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const otherUserId = data.participants.find((p: string) => p !== myUid);
        return {
          id: otherUserId,
          contactName: 'Loading...', // Name will be loaded by ChatListItem's hook
          avatar: '', // Avatar will be loaded by ChatListItem's hook
          lastMessage: '...',
          timestamp: data.lastUpdatedAt?.toDate() || new Date(),
          unreadCount: 0,
          messages: [],
          isGroup: false,
        };
      });
      // Use the new, more robust sync function
      syncOrUpdateChats(fetchedChats);
    }, (error) => {
      console.error("Firestore Permission Error in one-on-one chat listener:", error);
      Alert.alert("Sync Error", "Could not sync your chats. Please check your connection or app permissions.");
    });

    return () => {
      unsubscribeGroups();
      unsubscribeOneOnOne();
    };
  }, [syncOrUpdateChats]);


  const allChats = useMemo(() => {
    const combined = [...oneOnOneChats, ...groupChats];
    combined.sort((a, b) => {
      const timeA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
      const timeB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
      return timeB - timeA;
    });
    
    if (!searchText.trim()) {
      return combined;
    }
    return combined.filter(chat => 
      chat.contactName.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [oneOnOneChats, groupChats, searchText]);

  const handleSearch = async () => {
    if (!searchEmail.trim()) return;
    setLoading(true);
    setSearchResults([]);
    const myUid = auth.currentUser?.uid;
    const q = query(collection(db, "users"), where("email", "==", searchEmail.toLowerCase()));
    try {
      const querySnapshot = await getDocs(q);
      const results = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).filter(user => user.id !== myUid);
      if (results.length === 0) Alert.alert('User Not Found', querySnapshot.empty ? 'No user with this email.' : 'You cannot add yourself.');
      else setSearchResults(results);
    } catch (error) { Alert.alert("Search Error", "Could not perform search."); } 
    finally { setLoading(false); }
  };

  const handleAddChat = (user: any) => {
    if (addChat({ id: user.id, email: user.email, contactName: user.displayName, avatar: user.avatar })) {
      setSearchEmail('');
      setSearchResults([]);
    }
  };

  const handleChatItemPress = (item: Chat) => {
    if (item.isGroup) {
      router.push(`/group/${item.id}`);
    } else {
      router.push(`/chat/${item.id}`);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaView style={styles.container}>
        <View style={[styles.searchSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.searchContainer}>
            <TextInput 
              style={[styles.searchInput, { borderColor: colors.border, backgroundColor: colors.background, color: colors.text }]} 
              placeholder="Enter user's email to add..." 
              placeholderTextColor={colors.textSecondary}
              value={searchEmail} onChangeText={setSearchEmail} keyboardType="email-address" autoCapitalize="none" 
            />
            <TouchableOpacity style={[styles.searchButton, { backgroundColor: colors.primary }]} onPress={handleSearch} disabled={loading}>
              {loading ? <ActivityIndicator size="small" color={colors.background} /> : <Ionicons name="search" size={20} color={colors.background} />}
            </TouchableOpacity>
          </View>
        </View>

        {searchResults.length > 0 && (
          <View style={[styles.resultsSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Search Results</Text>
            <FlatList data={searchResults} renderItem={({item}) => <SearchResultItem item={item} onAdd={handleAddChat} />} keyExtractor={item => item.id} />
          </View>
        )}

        <View style={[styles.chatSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Chats</Text>
          <FlatList 
            data={allChats}
            renderItem={({item}) => <ChatListItem chat={item} onPress={() => handleChatItemPress(item)} />} 
            keyExtractor={item => item.id} 
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  {searchText ? 'No chats match your search.' : 'No chats yet. Add a user or create a group!'}
                </Text>
              </View>
            }
          />
        </View>
      </SafeAreaView>

      <CreateGroupButton onPress={showCreateGroup} />
      <CreateGroupModal visible={isCreateGroupVisible} onClose={hideCreateGroup} onGroupCreated={handleGroupCreated} />
      <FeedFloatingButton onPress={showFeed} />
      <FeedModal visible={isFeedVisible} onClose={hideFeed} />
      <StatusFloatingButton onPress={showStatus} />
      <StatusModal visible={isStatusVisible} onClose={hideStatus} statusService={statusService} />
      <NotesFloatingButton onPress={showNotes} />
      <NotesModal visible={isNotesVisible} onClose={hideNotes} notesService={notesService} />
      <AIBotFloatingButton onPress={showAIBot} />
      <AIBotModal visible={isAIBotVisible} onClose={hideAIBot} aiService={aiService} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  searchSection: { padding: 16, borderRadius: 8, marginBottom: 16, borderWidth: 1 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  searchContainer: { flexDirection: 'row', alignItems: 'center' },
  searchInput: { flex: 1, borderWidth: 1, borderRadius: 6, padding: 12, marginRight: 8, fontSize: 16 },
  searchButton: { padding: 12, borderRadius: 6 },
  resultsSection: { padding: 16, borderRadius: 8, marginBottom: 16, borderWidth: 1 },
  userItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  avatar: { fontSize: 24, marginRight: 12 },
  userInfo: { flex: 1 },
  userName: { fontSize: 16, fontWeight: '600' },
  addButton: { padding: 8, borderRadius: 20 },
  chatSection: { flex: 1, paddingHorizontal: 16, paddingTop: 16, borderRadius: 8, borderWidth: 1 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 40 },
  emptyText: { textAlign: 'center', fontSize: 16 },
});
