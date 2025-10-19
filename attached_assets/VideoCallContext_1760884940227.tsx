import React, { createContext, useState, useContext, ReactNode } from 'react';
import { useRouter } from 'expo-router';
import { db, auth } from '../firebaseConfig';
import { addDoc, collection, serverTimestamp, Timestamp } from 'firebase/firestore';
import { createGroupMeeting, getAuthToken } from '../services/group/GroupCallService';

interface VideoCallContextType {
  meetingId: string | null;
  token: string | null;
  isStartingCall: boolean;
  startCall: (groupId: string, groupName: string, callType: 'video' | 'audio') => Promise<void>;
  joinCall: (meetingId: string, groupId: string) => void;
  leaveCall: () => void;
}

const VideoCallContext = createContext<VideoCallContextType | undefined>(undefined);

export const VideoCallProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [meetingId, setMeetingId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isStartingCall, setIsStartingCall] = useState(false);
  const router = useRouter();

  const startCall = async (groupId: string, groupName: string, callType: 'video' | 'audio') => {
    if (isStartingCall) return;
    setIsStartingCall(true);
    try {
      const meetingData = await createGroupMeeting(groupId, callType);
      if (meetingData && meetingData.meetingId) {
        setMeetingId(meetingData.meetingId);
        const authToken = await getAuthToken();
        setToken(authToken);

        // Post a message to the group chat
        const myUid = auth.currentUser?.uid;
        if (myUid) {
          const expiryDate = new Date();
          expiryDate.setHours(expiryDate.getHours() + 1); // Call link expires in 1 hour
          
          await addDoc(collection(db, 'groups', groupId, 'messages'), {
            from: myUid,
            type: 'call',
            message: `Started a ${callType} call. Tap to join!`,
            callType: callType,
            meetingId: meetingData.meetingId,
            timestamp: serverTimestamp(),
            expiresAt: Timestamp.fromDate(expiryDate),
          });
        }
        
        router.push(`/group/call/${groupId}?meetingId=${meetingData.meetingId}&name=${encodeURIComponent(groupName)}`);
      }
    } catch (error) {
      console.error("Failed to start call:", error);
    } finally {
      setIsStartingCall(false);
    }
  };

  const joinCall = (meetingIdToJoin: string, groupId: string) => {
    setMeetingId(meetingIdToJoin);
    router.push(`/group/call/${groupId}?meetingId=${meetingIdToJoin}`);
  };

  const leaveCall = () => {
    setMeetingId(null);
    if(router.canGoBack()){
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <VideoCallContext.Provider value={{ meetingId, token, startCall, joinCall, leaveCall, isStartingCall }}>
      {children}
    </VideoCallContext.Provider>
  );
};

export const useVideoCall = (): VideoCallContextType => {
  const context = useContext(VideoCallContext);
  if (context === undefined) {
    throw new Error('useVideoCall must be used within a VideoCallProvider');
  }
  return context;
};
