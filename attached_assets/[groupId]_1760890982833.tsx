
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../../hooks/useTheme';
import { MeetingProvider, useMeeting, useParticipant, RTCView } from '@videosdk.live/react-native-sdk';
import { getAuthToken, validateGroupMeeting } from '../../../services/group/GroupCallService';

const ParticipantView = ({ participantId }: { participantId: string }) => {
  const { webcamStream, webcamOn, displayName, micOn } = useParticipant(participantId);
  const { colors } = useTheme();

  return (
    <View style={[styles.participantContainer, { backgroundColor: colors.surface }]}>
      {webcamOn && webcamStream ? (
        <RTCView
          streamURL={webcamStream.toURL()}
          objectFit="cover"
          style={styles.video}
        />
      ) : (
        <View style={[styles.videoPlaceholder, { backgroundColor: colors.background }]}>
          <Text style={[styles.participantName, { color: colors.text }]}>
            {displayName?.charAt(0).toUpperCase() || '?'}
          </Text>
        </View>
      )}
      <View style={styles.participantInfo}>
        <Text style={[styles.participantNameText, { color: colors.text }]} numberOfLines={1}>
          {displayName || 'Guest'}
        </Text>
        {!micOn && <MaterialIcons name="mic-off" size={16} color="#FF3B30" />}
      </View>
    </View>
  );
};

const MeetingView = () => {
  const { join, leave, toggleMic, toggleWebcam, participants, localParticipant } = useMeeting();
  const { colors } = useTheme();
  const router = useRouter();
  const [micOn, setMicOn] = useState(true);
  const [webcamOn, setWebcamOn] = useState(true);

  useEffect(() => {
    join();
  }, []);

  const handleLeave = () => {
    leave();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleToggleMic = () => {
    toggleMic();
    setMicOn(!micOn);
  };

  const handleToggleWebcam = () => {
    toggleWebcam();
    setWebcamOn(!webcamOn);
  };

  const participantIds = [...participants.keys()];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={styles.participantsGrid}>
        {participantIds.map((participantId) => (
          <ParticipantView key={participantId} participantId={participantId} />
        ))}
      </View>

      <View style={[styles.controls, { backgroundColor: colors.surface }]}>
        <TouchableOpacity
          onPress={handleToggleMic}
          style={[styles.controlButton, { backgroundColor: micOn ? colors.primary : '#FF3B30' }]}
        >
          <MaterialIcons name={micOn ? 'mic' : 'mic-off'} size={24} color="white" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleToggleWebcam}
          style={[styles.controlButton, { backgroundColor: webcamOn ? colors.primary : '#FF3B30' }]}
        >
          <MaterialIcons name={webcamOn ? 'videocam' : 'videocam-off'} size={24} color="white" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleLeave}
          style={[styles.controlButton, styles.leaveButton]}
        >
          <MaterialIcons name="call-end" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default function GroupCallScreen() {
  const { groupId, meetingId, name } = useLocalSearchParams<{ groupId: string; meetingId: string; name?: string }>();
  const { colors } = useTheme();
  const [token, setToken] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const initializeCall = async () => {
      try {
        if (!meetingId || !groupId) {
          throw new Error('Missing meeting or group ID');
        }

        const authToken = await getAuthToken();
        if (!authToken) {
          throw new Error('Failed to get authentication token');
        }

        const validation = await validateGroupMeeting(groupId, meetingId);
        if (!validation || validation.err) {
          throw new Error('Invalid or expired meeting');
        }

        setToken(authToken);
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to join call');
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/(tabs)');
        }
      } finally {
        setIsValidating(false);
      }
    };

    initializeCall();
  }, [meetingId, groupId]);

  if (isValidating || !token) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>Joining call...</Text>
      </View>
    );
  }

  return (
    <MeetingProvider
      config={{
        meetingId: meetingId!,
        micEnabled: true,
        webcamEnabled: true,
        name: name || 'Guest',
      }}
      token={token}
    >
      <MeetingView />
    </MeetingProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  participantsGrid: {
    flex: 1,
    padding: 10,
  },
  participantContainer: {
    flex: 1,
    borderRadius: 10,
    overflow: 'hidden',
    margin: 5,
    minHeight: 200,
  },
  video: {
    flex: 1,
  },
  videoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  participantName: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  participantInfo: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  participantNameText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 5,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 15,
  },
  controlButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leaveButton: {
    backgroundColor: '#FF3B30',
  },
});
