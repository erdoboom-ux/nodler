
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 5000;

// Replace with your actual VideoSDK API key and secret from https://app.videosdk.live/
const VIDEOSDK_API_KEY = process.env.VIDEOSDK_API_KEY;
const VIDEOSDK_SECRET = process.env.VIDEOSDK_SECRET;

app.use(cors());
app.use(express.json());

// Generate VideoSDK token
app.get('/api/video/token', async (req, res) => {
  try {
    if (!VIDEOSDK_API_KEY || !VIDEOSDK_SECRET) {
      return res.status(500).json({ 
        error: 'VideoSDK credentials not configured',
        message: 'Please set VIDEOSDK_API_KEY and VIDEOSDK_SECRET environment variables'
      });
    }

    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        apikey: VIDEOSDK_API_KEY,
        permissions: ['allow_join', 'allow_mod'],
        version: 2,
      })
    };

    const response = await fetch('https://api.videosdk.live/v2/api-keys/generate-token', options);
    const data = await response.json();

    if (data.token) {
      res.json({ token: data.token });
    } else {
      res.status(500).json({ error: 'Failed to generate token', details: data });
    }
  } catch (error) {
    console.error('Token generation error:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

// Create a new meeting room
app.post('/api/video/create-meeting', async (req, res) => {
  try {
    const { token, groupId, callType } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }

    const options = {
      method: 'POST',
      headers: { 
        Authorization: token, 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({
        customRoomId: `group_${groupId}_${Date.now()}`,
        autoCloseConfig: {
          type: 'session-end-and-deactivate',
          duration: 600
        }
      })
    };

    const response = await fetch('https://api.videosdk.live/v2/rooms', options);
    const data = await response.json();

    if (data.roomId) {
      res.json({ 
        meetingId: data.roomId,
        groupId,
        callType,
        createdAt: new Date().toISOString()
      });
    } else {
      res.status(500).json({ error: 'Failed to create meeting', details: data });
    }
  } catch (error) {
    console.error('Meeting creation error:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

// Validate a meeting room
app.get('/api/video/validate-meeting/:meetingId', async (req, res) => {
  try {
    const { meetingId } = req.params;
    const token = req.headers.authorization;

    if (!token) {
      return res.status(400).json({ error: 'Authorization token is required' });
    }

    const options = {
      method: 'GET',
      headers: { 
        Authorization: token, 
        'Content-Type': 'application/json' 
      }
    };

    const response = await fetch(`https://api.videosdk.live/v2/rooms/validate/${meetingId}`, options);
    
    if (response.status === 400) {
      const text = await response.text();
      return res.status(400).json({ error: 'Invalid meeting', message: text });
    }

    const data = await response.json();

    if (data.roomId) {
      res.json({ meetingId: data.roomId, valid: true });
    } else {
      res.status(404).json({ error: 'Meeting not found', details: data });
    }
  } catch (error) {
    console.error('Meeting validation error:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

// Get meeting details
app.get('/api/video/meeting/:meetingId', async (req, res) => {
  try {
    const { meetingId } = req.params;
    const token = req.headers.authorization;

    if (!token) {
      return res.status(400).json({ error: 'Authorization token is required' });
    }

    const options = {
      method: 'GET',
      headers: { 
        Authorization: token, 
        'Content-Type': 'application/json' 
      }
    };

    const response = await fetch(`https://api.videosdk.live/v2/sessions?roomId=${meetingId}`, options);
    const data = await response.json();

    res.json(data);
  } catch (error) {
    console.error('Get meeting error:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Video call backend server running on port ${PORT}`);
  console.log(`Health check: http://0.0.0.0:${PORT}/health`);
  if (!VIDEOSDK_API_KEY || !VIDEOSDK_SECRET) {
    console.warn('⚠️  WARNING: VideoSDK credentials not set! Please configure environment variables.');
  }
});
