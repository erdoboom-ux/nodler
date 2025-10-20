import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, ActivityIndicator, Image } from 'react-native';
// --- 1. IMPORT useNavigation ---
import { useLocalSearchParams, Stack, useRouter, useNavigation } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../../hooks/useTheme';
import { useGroupManagement } from '../../../hooks/useGroupManagement';
import { GroupMember } from '../../../types';
import { auth } from '../../../firebaseConfig';

const MemberItem: React.FC<{ member: GroupMember; myRole: 'admin' | 'member' | null; onRemove: () => void; onUpdateRole: (newRole: 'admin' | 'member') => void; }> = ({ member, myRole, onRemove, onUpdateRole }) => {
  const { colors } = useTheme();
  const myUid = auth.currentUser?.uid;
  const isAdmin = myRole === 'admin';
  const isSelf = member.id === myUid;

  const handlePress = () => {
    if (!isAdmin || isSelf) return;

    const actions = [];
    if (member.role === 'member') {
      actions.push({ text: 'Make Admin', onPress: () => onUpdateRole('admin') });
    } else {
      actions.push({ text: 'Make Member', onPress: () => onUpdateRole('member') });
    }
    actions.push({ text: 'Remove from Group', style: 'destructive', onPress: onRemove });
    actions.push({ text: 'Cancel', style: 'cancel' });

    Alert.alert(`Manage ${member.displayName || member.email}`, '', actions);
  };

  return (
    <TouchableOpacity onPress={handlePress} disabled={!isAdmin || isSelf} style={[styles.memberItem, { borderBottomColor: colors.border }]}>
      <Image source={{ uri: member.avatar }} style={styles.memberAvatar} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.memberName, { color: colors.text }]}>{member.displayName || member.email}{isSelf ? ' (You)' : ''}</Text>
        <Text style={[styles.memberRole, { color: colors.textSecondary }]}>{member.role}</Text>
      </View>
      {isAdmin && !isSelf && <MaterialIcons name="more-vert" size={24} color={colors.textSecondary} />}
    </TouchableOpacity>
  );
};


export default function GroupInfoScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const { groupDetails, members, myRole, isLoading, updateGroupName, removeMember, updateMemberRole, leaveGroup } = useGroupManagement(groupId);

  // --- 2. GET THE NAVIGATION OBJECT ---
  const navigation = useNavigation(); 

  const [newName, setNewName] = useState('');

  if (isLoading) {
    return <View style={styles.centered}><ActivityIndicator color={colors.primary} /></View>;
  }

  if (!groupDetails) {
    setTimeout(() => {
        if(router.canGoBack()) {
            router.back();
        } else {
            router.replace('/(tabs)');
        }
    }, 1000);
    return <View style={styles.centered}><Text style={{ color: colors.text }}>Group not found or you have been removed.</Text></View>;
  }
  
  const handleLeave = () => {
    Alert.alert('Leave Group', 'Are you sure you want to leave this group?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Leave', 
        style: 'destructive', 
        onPress: async () => {
          const success = await leaveGroup();
          if (success) {
            // --- 3. THE FIX: Go back to the first screen in the stack ---
            navigation.popToTop();
          }
        }
      },
    ]);
  };

  const handleSaveName = () => {
    if (newName.trim()) {
      updateGroupName(newName.trim());
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ title: 'Group Info', headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.text }} />

      <FlatList
        ListHeaderComponent={
          <>
            <View style={styles.headerContainer}>
               <View style={[styles.groupAvatar, { backgroundColor: colors.surface }]}>
                 <Text style={[styles.groupAvatarText, { color: colors.text }]}>{groupDetails.name.charAt(0).toUpperCase()}</Text>
               </View>
               {myRole === 'admin' ? (
                 <View style={styles.editNameContainer}>
                    <TextInput
                        defaultValue={groupDetails.name}
                        onChangeText={setNewName}
                        style={[styles.nameInput, { color: colors.text, borderColor: colors.border }]}
                        placeholder="Enter new group name"
                        placeholderTextColor={colors.textSecondary}
                    />
                    <TouchableOpacity onPress={handleSaveName} style={[styles.saveButton, { backgroundColor: colors.primary }]}>
                        <Text style={{color: colors.background}}>Save</Text>
                    </TouchableOpacity>
                 </View>
               ) : (
                <Text style={[styles.groupName, { color: colors.text }]}>{groupDetails.name}</Text>
               )}
            </View>
            <Text style={[styles.membersTitle, { color: colors.text }]}>{members.length} Members</Text>
          </>
        }
        data={members}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MemberItem 
            member={item} 
            myRole={myRole}
            onRemove={() => removeMember(item.id)} 
            onUpdateRole={(newRole) => updateMemberRole(item.id, newRole)}
          />
        )}
        ListFooterComponent={
            <TouchableOpacity onPress={handleLeave} style={styles.leaveButton}>
              <Text style={styles.leaveButtonText}>Leave Group</Text>
            </TouchableOpacity>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' },
  headerContainer: { alignItems: 'center', padding: 20, borderBottomWidth: 1, borderColor: '#333' },
  groupAvatar: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  groupAvatarText: { fontSize: 40, fontWeight: 'bold' },
  groupName: { fontSize: 24, fontWeight: 'bold' },
  editNameContainer: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  nameInput: { flex: 1, padding: 10, borderWidth: 1, borderRadius: 8, fontSize: 16 },
  saveButton: { padding: 12, marginLeft: 8, borderRadius: 8 },
  membersTitle: { fontSize: 16, fontWeight: '600', padding: 16, borderBottomWidth: 1, borderColor: '#333' },
  memberItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  memberAvatar: { width: 40, height: 40, borderRadius: 20, marginRight: 12, backgroundColor: '#555' },
  memberName: { fontSize: 16, fontWeight: '500' },
  memberRole: { fontSize: 12, textTransform: 'capitalize' },
  leaveButton: { margin: 20, alignItems: 'center', padding: 12 },
  leaveButtonText: { color: '#FF3B30', fontSize: 16 },
});
