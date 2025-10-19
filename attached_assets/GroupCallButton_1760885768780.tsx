import React from 'react';
import { TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useVideoCall } from '../../context/VideoCallContext';
import { useTheme } from '../../hooks/useTheme';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebaseConfig';

interface GroupCallButtonProps {
  groupId: string;
}

export const GroupCallButton: React.FC<GroupCallButtonProps> = ({ groupId }) => {
  const { startCall, isStartingCall } = useVideoCall();
  const { colors } = useTheme();

  const handlePress = () => {
    Alert.alert(
      'Start Call',
      'Choose the type of call to start.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Audio Call', onPress: () => initiateCall('audio') },
        { text: 'Video Call', onPress: () => initiateCall('video') },
      ],
      { cancelable: true }
    );
  };

  const initiateCall = async (callType: 'video' | 'audio') => {
    const groupDoc = await getDoc(doc(db, 'groups', groupId));
    const groupName = groupDoc.exists() ? groupDoc.data().name : 'Group';
    await startCall(groupId, groupName, callType);
  };

  return (
    <TouchableOpacity onPress={handlePress} disabled={isStartingCall} style={{ padding: 5, marginRight: 10 }}>
      {isStartingCall ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <MaterialIcons name="duo" size={24} color={colors.text} />
      )}
    </TouchableOpacity>
  );
};
