import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import {
  MeetingProvider,
  useMeeting,
  useParticipant,
  MediaStream,
  RTCView,
} from '@videosdk.live/react-native-sdk';
import { MaterialIcons } from '@expo/vector-icons';
import { useVideoCall } from '../../../context/VideoCallContext';
import { useTheme } from '../../../hooks/useTheme';
import { auth } from '../../../firebaseConfig';

const ParticipantView = ({ participantId }: { participantId: string }) => {
  const { webcamStream, webcamOn, displayName, isLocal } = useParticipant(participantId);
  const { colors } = useTheme();

  return (
    <View style={styles.participantContainer}>
      {webcamOn && webcamStream ? (
        <RTCView
          streamURL={new MediaStream([webcamStream.track]).toURL()}
          objectFit={'cover'}
          style={styles.rtcView}
        />
      ) : (
        <View style={[styles.avatarContainer, { backgroundColor: colors.surface }]}>
          <Text style={[styles.avatarText, { color: colors.text }]}>{displayName?.charAt(0).toUpperCase()}</Text>
        </View>
      )}
      <View style={styles.displayNameContainer}>
        <Text style={styles.displayNameText}>{displayName} {isLocal ? "(You)" : ""}</Text>
      </View>
    </View>
  );
};

const Controls = () => {
    const { leave, toggleWebcam, toggleMic, localParticipant } = useMeeting();
    const { colors } = useTheme();
    const isMicOn = localParticipant?.micOn;
    const isWebcamOn = localParticipant?.webcamOn;

    return (
        <View style={[styles.controlsContainer, { backgroundColor: colors.background }]}>
            <TouchableOpacity onPress={() => toggleMic()} style={[styles.controlButton, { backgroundColor: isMicOn ? colors.primary : colors.surface }]}>
                <MaterialIcons name={isMicOn ? "mic" : "mic-off"} size={28} color="white" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => leave()} style={[styles.controlButton, { backgroundColor: '#FF3B30' }]}>
                <MaterialIcons name="call-end" size={28} color="white" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => toggleWebcam()} style={[styles.controlButton, { backgroundColor: isWebcamOn ? colors.primary : colors.surface }]}>
                <MaterialIcons name={isWebcamOn ? "videocam" : "videocam-off"} size={28} color="white" />
            </TouchableOpacity>
        </View>
    );
};

const CallScreenContent = () => {
  const { colors } = useTheme();
  const { localParticipant, participants, isMeetingJoined } = useMeeting();

  if (!isMeetingJoined) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.text, marginTop: 10 }}>Joining call...</Text>
      </View>
    );
  }

  const participantIds = [localParticipant.id, ...participants.keys()];

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={participantIds}
        renderItem={({ item }) => <ParticipantView participantId={item} />}
        keyExtractor={(item) => item}
        numColumns={2}
        style={{ flex: 1 }}
      />
      <Controls />
    </View>
  );
};


export default function GroupCallScreen() {
  const { colors } = useTheme();
  const { meetingId, token, leaveCall } = useVideoCall();
  const { name = 'Group Call' } = useLocalSearchParams<{ name?: string }>();
  const myName = auth.currentUser?.displayName || 'Guest';

  if (!token || !meetingId) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text, fontSize: 18 }}>Call session not found.</Text>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <MeetingProvider
        config={{
          meetingId,
          micEnabled: true,
          webcamEnabled: true,
          name: myName,
          notification: { title: "Video SDK Meeting", message: "Meeting is running." }
        }}
        token={token}
        reinitialiseMeetingOnTokenChange={false}
        joinWithoutUserInteraction={true}
        onMeetingLeft={leaveCall}
      >
        <CallScreenContent />
      </MeetingProvider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  participantContainer: {
    flex: 1,
    margin: 4,
    aspectRatio: 1,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  rtcView: {
    width: '100%',
    height: '100%',
  },
  avatarContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
  },
  displayNameContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: 6,
  },
  displayNameText: {
    color: 'white',
    fontSize: 12,
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingVertical: 15,
    paddingBottom: 25,
  },
  controlButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
