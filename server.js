
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const API_BASE_URL = "https://api.videosdk.live";
const VIDEOSDK_TOKEN = process.env.VIDEOSDK_TOKEN || process.env.REACT_APP_VIDEOSDK_TOKEN;
const API_AUTH_URL = process.env.API_AUTH_URL || process.env.REACT_APP_AUTH_URL;

// Get token endpoint
app.get('/api/get-token', async (req, res) => {
  try {
    if (VIDEOSDK_TOKEN && API_AUTH_URL) {
      return res.status(400).json({ 
        error: "Provide only ONE PARAMETER - either Token or Auth API" 
      });
    } else if (VIDEOSDK_TOKEN) {
      return res.json({ token: VIDEOSDK_TOKEN });
    } else if (API_AUTH_URL) {
      const response = await fetch(`${API_AUTH_URL}/get-token`, {
        method: "GET",
      });
      const data = await response.json();
      return res.json({ token: data.token });
    } else {
      return res.status(400).json({ 
        error: "Please add a token or Auth Server URL" 
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create meeting endpoint
app.post('/api/create-meeting', async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: "Token is required" });
    }

    const url = `${API_BASE_URL}/v2/rooms`;
    const options = {
      method: "POST",
      headers: { 
        Authorization: token, 
        "Content-Type": "application/json" 
      },
    };

    const response = await fetch(url, options);
    const data = await response.json();

    if (data.roomId) {
      res.json({ meetingId: data.roomId, err: null });
    } else {
      res.json({ meetingId: null, err: data.error });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Validate meeting endpoint
app.post('/api/validate-meeting', async (req, res) => {
  try {
    const { roomId, token } = req.body;

    if (!roomId || !token) {
      return res.status(400).json({ error: "roomId and token are required" });
    }

    const url = `${API_BASE_URL}/v2/rooms/validate/${roomId}`;
    const options = {
      method: "GET",
      headers: { 
        Authorization: token, 
        "Content-Type": "application/json" 
      },
    };

    const response = await fetch(url, options);

    if (response.status === 400) {
      const data = await response.text();
      return res.json({ meetingId: null, err: data });
    }

    const data = await response.json();

    if (data.roomId) {
      res.json({ meetingId: data.roomId, err: null });
    } else {
      res.json({ meetingId: null, err: data.error });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Join meeting endpoint - returns URL for WebView
app.post('/api/meetings/join', async (req, res) => {
  try {
    const { groupId, participantName, callType } = req.body;

    if (!groupId || !participantName) {
      return res.status(400).json({ error: "groupId and participantName are required" });
    }

    // Get or create token
    let token = VIDEOSDK_TOKEN;
    if (!token && API_AUTH_URL) {
      const response = await fetch(`${API_AUTH_URL}/get-token`, {
        method: "GET",
      });
      const data = await response.json();
      token = data.token;
    }

    if (!token) {
      return res.status(400).json({ error: "No token available" });
    }

    // Create a new meeting
    const createUrl = `${API_BASE_URL}/v2/rooms`;
    const createOptions = {
      method: "POST",
      headers: { 
        Authorization: token, 
        "Content-Type": "application/json" 
      },
    };

    const createResponse = await fetch(createUrl, createOptions);
    const createData = await createResponse.json();

    if (!createData.roomId) {
      return res.status(500).json({ error: "Failed to create meeting" });
    }

    // Generate URL for WebView
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const videoCallUrl = `${baseUrl}/video-call.html?meetingId=${createData.roomId}&token=${encodeURIComponent(token)}&name=${encodeURIComponent(participantName)}`;

    res.json({
      success: true,
      meetingId: createData.roomId,
      url: videoCallUrl,
      groupId,
      callType: callType || 'video'
    });

  } catch (error) {
    console.error('Error in /api/meetings/join:', error);
    res.status(500).json({ error: error.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend server is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend server running on port ${PORT}`);
  console.log(`Test endpoints at http://0.0.0.0:${PORT}/api/health`);
});