
const API_BASE_URL = 'https://cc5b3c09-88ae-4d19-a5ec-a5d6d1b63441-00-50st4w9mnprz.sisko.replit.dev';

export const healthCheck = async (): Promise<any | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    if (!response.ok) {
      throw new Error('Health check failed');
    }
    return await response.json();
  } catch (error) {
    console.error('Error during health check:', error);
    return null;
  }
};

export const getAuthToken = async (): Promise<string | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/get-token`);
    if (!response.ok) {
      throw new Error('Failed to get auth token');
    }
    const { token } = await response.json();
    return token;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

export const createGroupMeeting = async (groupId: string, callType: 'video' | 'audio'): Promise<any | null> => {
  try {
    const token = await getAuthToken();
    if (!token) {
        throw new Error('Failed to get auth token for creating meeting');
    }
    const response = await fetch(`${API_BASE_URL}/api/create-meeting`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token }),
    });
    if (!response.ok) {
      throw new Error('Failed to create group meeting');
    }
    return await response.json();
  } catch (error) {
    console.error('Error creating group meeting:', error);
    return null;
  }
};

export const validateGroupMeeting = async (groupId: string, meetingId: string): Promise<any | null> => {
  try {
    const token = await getAuthToken();
    if (!token) {
        throw new Error('Failed to get auth token for validating meeting');
    }
    const response = await fetch(`${API_BASE_URL}/api/validate-meeting`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ roomId: meetingId, token }),
    });
    if (!response.ok) {
      throw new Error('Failed to validate group meeting');
    }
    return await response.json();
  } catch (error) {
    console.error('Error validating group meeting:', error);
    return null;
  }
};

export const endGroupMeeting = async (groupId: string, meetingId: string): Promise<any | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/group/${groupId}/end-meeting/${meetingId}`, {
      method: 'POST',
    });
    if (!response.ok) {
      throw new Error('Failed to end group meeting');
    }
    return await response.json();
  } catch (error) {
    console.error('Error ending group meeting:', error);
    return null;
  }
};

export const getGroupMeetingParticipants = async (groupId: string, meetingId: string): Promise<any | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/group/${groupId}/meeting/${meetingId}/participants`);
    if (!response.ok) {
      throw new Error('Failed to get group meeting participants');
    }
    return await response.json();
  } catch (error) {
    console.error('Error getting group meeting participants:', error);
    return null;
  }
};
