import React, { useMemo, useState } from 'react'; // 1. Import useState
import { View, Text, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Chat } from '../types';
import { useUserProfile } from '../hooks/useUserProfile';
import { useTheme } from '../hooks/useTheme';
import { useChatStore } from '../store/chatStore';

interface ChatListItemProps {
  chat: Chat;
  onPress: () => void;
}

export const ChatListItem: React.FC<ChatListItemProps> = ({ chat, onPress }) => {
  const userProfile = useUserProfile(chat.isGroup ? undefined : chat.id);
  const { colors } = useTheme();
  const removeChat = useChatStore((state) => state.removeChat);
  
  // --- 2. ADD STATE TO PREVENT MULTIPLE PRESSES ---
  const [isPressed, setIsPressed] = useState(false);

  const contactDisplayName = useMemo(() => {
    if (chat.isGroup) {
      return chat.contactName || '(Unnamed Group)';
    }
    if (!userProfile) return chat.contactName || '(Unknown User)';
    if (userProfile.displayName) return `${userProfile.email} (${userProfile.displayName})`;
    return userProfile.email;
  }, [userProfile, chat.contactName, chat.isGroup]);

  const handleLongPress = () => {
    Alert.alert(
      'Remove Chat',
      `Are you sure you want to remove your chat with ${contactDisplayName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => removeChat(chat.id) }
      ]
    );
  };

  // --- 3. CREATE A WRAPPER FUNCTION FOR onPress ---
  const handlePress = () => {
    if (isPressed) {
      return; // If already pressed, do nothing
    }
    setIsPressed(true); // Disable button immediately
    onPress(); // Execute the navigation

    // Re-enable the button after 1 second. This allows the navigation
    // animation to complete and prevents the button from getting stuck.
    setTimeout(() => {
      setIsPressed(false);
    }, 1000);
  };

  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor: colors.surface, borderBottomColor: colors.border }]} 
      onPress={handlePress} // Use the new handler
      onLongPress={handleLongPress}
      activeOpacity={0.7} // Give visual feedback on press
    >
      {chat.isGroup ? (
        <View style={[styles.avatarContainer, { backgroundColor: colors.border }]}>
          <MaterialIcons 
            name='groups'
            size={30} 
            color={colors.textSecondary} 
          />
        </View>
      ) : (
        <Image 
          source={{ uri: userProfile?.avatar }} 
          style={[styles.avatar, { backgroundColor: colors.border }]} 
        />
      )}
      <View style={styles.contentContainer}>
        <View style={styles.headerRow}>
          <Text style={[styles.contactName, { color: colors.text }]} numberOfLines={1}>{contactDisplayName}</Text>
          <Text style={[styles.timestamp, { color: colors.textSecondary }]}>
            {new Date(chat.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
          </Text>
        </View>
        <View style={styles.messageRow}>
          <Text style={[styles.lastMessage, { color: colors.textSecondary }]} numberOfLines={1}>
            {chat.lastMessage}
          </Text>
          {chat.unreadCount > 0 && 
            <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
              <Text style={[styles.unreadCount, { color: colors.background }]}>{chat.unreadCount}</Text>
            </View>
          }
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  avatar: { 
    width: 50, 
    height: 50, 
    borderRadius: 25, 
    marginRight: 12,
  },
  avatarContainer: {
    width: 50, 
    height: 50, 
    borderRadius: 25, 
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  contentContainer: { flex: 1, justifyContent: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  contactName: { fontSize: 16, fontWeight: '600', flexShrink: 1 },
  timestamp: { fontSize: 12, marginLeft: 8 },
  messageRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lastMessage: { fontSize: 14, flex: 1, marginRight: 8 },
  unreadBadge: { borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2, minWidth: 20, alignItems: 'center' },
  unreadCount: { fontSize: 12, fontWeight: 'bold' }
});
