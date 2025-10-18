const API_BASE_URL = "https://api.videosdk.live";
const VIDEOSDK_TOKEN = process.env.REACT_APP_VIDEOSDK_TOKEN;
const API_AUTH_URL = process.env.REACT_APP_AUTH_URL || "http://localhost:5000";

export const getToken = async () => {
  if (VIDEOSDK_TOKEN && API_AUTH_URL && API_AUTH_URL !== "http://localhost:5000") {
    console.error(
      "Error: Provide only ONE PARAMETER - either Token or Auth API"
    );
  } else if (VIDEOSDK_TOKEN) {
    return VIDEOSDK_TOKEN;
  } else {
    try {
      const res = await fetch(`${API_AUTH_URL}/api/video/token`, {
        method: "GET",
      });
      const { token } = await res.json();
      return token;
    } catch (error) {
      console.error("Error fetching token from backend:", error);
      throw error;
    }
  }
};

export const createMeeting = async ({ token, groupId = null, callType = 'video' }) => {
  try {
    const backendUrl = API_AUTH_URL || "http://localhost:5000";
    const response = await fetch(`${backendUrl}/api/video/create-meeting`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, groupId, callType })
    });

    const data = await response.json();

    if (data.meetingId) {
      return { meetingId: data.meetingId, err: null };
    } else {
      return { meetingId: null, err: data.error || 'Failed to create meeting' };
    }
  } catch (error) {
    console.error("Error creating meeting:", error);
    return { meetingId: null, err: error.message };
  }
};

export const validateMeeting = async ({ roomId, token }) => {
  try {
    const backendUrl = API_AUTH_URL || "http://localhost:5000";
    const response = await fetch(`${backendUrl}/api/video/validate-meeting/${roomId}`, {
      method: "GET",
      headers: { Authorization: token, "Content-Type": "application/json" },
    });

    if (response.status === 400) {
      const data = await response.json();
      return { meetingId: null, err: data.message || 'Invalid meeting' };
    }

    const data = await response.json();

    if (data.meetingId) {
      return { meetingId: data.meetingId, err: null };
    } else {
      return { meetingId: null, err: data.error || 'Meeting not found' };
    }
  } catch (error) {
    console.error("Error validating meeting:", error);
    return { meetingId: null, err: error.message };
  }
};
