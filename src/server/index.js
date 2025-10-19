
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const VIDEOSDK_API_KEY = process.env.VIDEOSDK_API_KEY;
const VIDEOSDK_SECRET = process.env.VIDEOSDK_SECRET;
const VIDEOSDK_API_ENDPOINT = "https://api.videosdk.live";

// Generate VideoSDK token
app.get('/get-token', (req, res) => {
  try {
    if (!VIDEOSDK_API_KEY || !VIDEOSDK_SECRET) {
      return res.status(500).json({ error: 'VideoSDK credentials not configured' });
    }

    const options = { 
      expiresIn: '10m', 
      algorithm: 'HS256' 
    };

    const jwt = require('jsonwebtoken');
    const payload = {
      apikey: VIDEOSDK_API_KEY,
      permissions: ['allow_join', 'allow_mod'],
      version: 2,
    };

    const token = jwt.sign(payload, VIDEOSDK_SECRET, options);
    res.json({ token });
  } catch (error) {
    console.error('Error generating token:', error);
    res.status(500).json({ error: 'Failed to generate token' });
  }
});

// Create a new meeting for group
app.post('/api/group/:groupId/create-meeting', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { callType = 'video' } = req.body;

    if (!VIDEOSDK_API_KEY || !VIDEOSDK_SECRET) {
      return res.status(500).json({ error: 'VideoSDK credentials not configured' });
    }

    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { apikey: VIDEOSDK_API_KEY, permissions: ['allow_join', 'allow_mod'], version: 2 },
      VIDEOSDK_SECRET,
      { expiresIn: '24h', algorithm: 'HS256' }
    );

    const response = await fetch(`${VIDEOSDK_API_ENDPOINT}/v2/rooms`, {
      method: 'POST',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customRoomId: `group-${groupId}-${Date.now()}`,
        autoCloseConfig: {
          type: 'session-ended',
          duration: 300,
        },
      }),
    });

    const data = await response.json();

    if (data.roomId) {
      res.json({
        success: true,
        meetingId: data.roomId,
        token,
        groupId,
        callType,
        message: `${callType === 'audio' ? 'Voice' : 'Video'} call created successfully`,
      });
    } else {
      res.status(400).json({ error: data.error || 'Failed to create meeting' });
    }
  } catch (error) {
    console.error('Error creating meeting:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Validate existing meeting
app.get('/api/group/:groupId/validate-meeting/:meetingId', async (req, res) => {
  try {
    const { groupId, meetingId } = req.params;

    if (!VIDEOSDK_API_KEY || !VIDEOSDK_SECRET) {
      return res.status(500).json({ error: 'VideoSDK credentials not configured' });
    }

    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { apikey: VIDEOSDK_API_KEY, permissions: ['allow_join', 'allow_mod'], version: 2 },
      VIDEOSDK_SECRET,
      { expiresIn: '24h', algorithm: 'HS256' }
    );

    const response = await fetch(`${VIDEOSDK_API_ENDPOINT}/v2/rooms/validate/${meetingId}`, {
      method: 'GET',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
    });

    if (response.status === 400) {
      const text = await response.text();
      return res.status(400).json({ error: text, valid: false });
    }

    const data = await response.json();

    if (data.roomId) {
      res.json({
        success: true,
        valid: true,
        meetingId: data.roomId,
        token,
        groupId,
      });
    } else {
      res.status(400).json({ error: data.error || 'Invalid meeting', valid: false });
    }
  } catch (error) {
    console.error('Error validating meeting:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// End a meeting
app.post('/api/group/:groupId/end-meeting/:meetingId', async (req, res) => {
  try {
    const { groupId, meetingId } = req.params;

    if (!VIDEOSDK_API_KEY || !VIDEOSDK_SECRET) {
      return res.status(500).json({ error: 'VideoSDK credentials not configured' });
    }

    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { apikey: VIDEOSDK_API_KEY, permissions: ['allow_join', 'allow_mod'], version: 2 },
      VIDEOSDK_SECRET,
      { expiresIn: '24h', algorithm: 'HS256' }
    );

    const response = await fetch(`${VIDEOSDK_API_ENDPOINT}/v2/rooms/${meetingId}/end`, {
      method: 'POST',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    res.json({
      success: true,
      message: 'Meeting ended successfully',
      groupId,
      meetingId,
    });
  } catch (error) {
    console.error('Error ending meeting:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get active participants in a meeting
app.get('/api/group/:groupId/meeting/:meetingId/participants', async (req, res) => {
  try {
    const { groupId, meetingId } = req.params;

    if (!VIDEOSDK_API_KEY || !VIDEOSDK_SECRET) {
      return res.status(500).json({ error: 'VideoSDK credentials not configured' });
    }

    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { apikey: VIDEOSDK_API_KEY, permissions: ['allow_join', 'allow_mod'], version: 2 },
      VIDEOSDK_SECRET,
      { expiresIn: '24h', algorithm: 'HS256' }
    );

    const response = await fetch(`${VIDEOSDK_API_ENDPOINT}/v2/sessions/?roomId=${meetingId}`, {
      method: 'GET',
      headers: {
        'Authorization': token,
      },
    });

    const data = await response.json();

    res.json({
      success: true,
      groupId,
      meetingId,
      participants: data.data || [],
    });
  } catch (error) {
    console.error('Error fetching participants:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
  console.log(`VideoSDK configured: ${!!VIDEOSDK_API_KEY && !!VIDEOSDK_SECRET}`);
});
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const VIDEOSDK_API_KEY = process.env.VIDEOSDK_API_KEY;
const VIDEOSDK_SECRET = process.env.VIDEOSDK_SECRET;
const VIDEOSDK_API_ENDPOINT = "https://api.videosdk.live";

// Generate VideoSDK token
app.get('/get-token', (req, res) => {
  try {
    if (!VIDEOSDK_API_KEY || !VIDEOSDK_SECRET) {
      return res.status(500).json({ error: 'VideoSDK credentials not configured' });
    }

    const options = { 
      expiresIn: '10m', 
      algorithm: 'HS256' 
    };

    const jwt = require('jsonwebtoken');
    const payload = {
      apikey: VIDEOSDK_API_KEY,
      permissions: ['allow_join', 'allow_mod'],
      version: 2,
    };

    const token = jwt.sign(payload, VIDEOSDK_SECRET, options);
    res.json({ token });
  } catch (error) {
    console.error('Error generating token:', error);
    res.status(500).json({ error: 'Failed to generate token' });
  }
});

// Create a new meeting for group
app.post('/api/group/:groupId/create-meeting', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { callType = 'video' } = req.body;

    if (!VIDEOSDK_API_KEY || !VIDEOSDK_SECRET) {
      return res.status(500).json({ error: 'VideoSDK credentials not configured' });
    }

    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { apikey: VIDEOSDK_API_KEY, permissions: ['allow_join', 'allow_mod'], version: 2 },
      VIDEOSDK_SECRET,
      { expiresIn: '24h', algorithm: 'HS256' }
    );

    const response = await fetch(`${VIDEOSDK_API_ENDPOINT}/v2/rooms`, {
      method: 'POST',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customRoomId: `group-${groupId}-${Date.now()}`,
        autoCloseConfig: {
          type: 'session-ended',
          duration: 300,
        },
      }),
    });

    const data = await response.json();

    if (data.roomId) {
      res.json({
        success: true,
        meetingId: data.roomId,
        token,
        groupId,
        callType,
        message: `${callType === 'audio' ? 'Voice' : 'Video'} call created successfully`,
      });
    } else {
      res.status(400).json({ error: data.error || 'Failed to create meeting' });
    }
  } catch (error) {
    console.error('Error creating meeting:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Validate existing meeting
app.get('/api/group/:groupId/validate-meeting/:meetingId', async (req, res) => {
  try {
    const { groupId, meetingId } = req.params;

    if (!VIDEOSDK_API_KEY || !VIDEOSDK_SECRET) {
      return res.status(500).json({ error: 'VideoSDK credentials not configured' });
    }

    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { apikey: VIDEOSDK_API_KEY, permissions: ['allow_join', 'allow_mod'], version: 2 },
      VIDEOSDK_SECRET,
      { expiresIn: '24h', algorithm: 'HS256' }
    );

    const response = await fetch(`${VIDEOSDK_API_ENDPOINT}/v2/rooms/validate/${meetingId}`, {
      method: 'GET',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
    });

    if (response.status === 400) {
      const text = await response.text();
      return res.status(400).json({ error: text, valid: false });
    }

    const data = await response.json();

    if (data.roomId) {
      res.json({
        success: true,
        valid: true,
        meetingId: data.roomId,
        token,
        groupId,
      });
    } else {
      res.status(400).json({ error: data.error || 'Invalid meeting', valid: false });
    }
  } catch (error) {
    console.error('Error validating meeting:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// End a meeting
app.post('/api/group/:groupId/end-meeting/:meetingId', async (req, res) => {
  try {
    const { groupId, meetingId } = req.params;

    if (!VIDEOSDK_API_KEY || !VIDEOSDK_SECRET) {
      return res.status(500).json({ error: 'VideoSDK credentials not configured' });
    }

    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { apikey: VIDEOSDK_API_KEY, permissions: ['allow_join', 'allow_mod'], version: 2 },
      VIDEOSDK_SECRET,
      { expiresIn: '24h', algorithm: 'HS256' }
    );

    const response = await fetch(`${VIDEOSDK_API_ENDPOINT}/v2/rooms/${meetingId}/end`, {
      method: 'POST',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    res.json({
      success: true,
      message: 'Meeting ended successfully',
      groupId,
      meetingId,
    });
  } catch (error) {
    console.error('Error ending meeting:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get active participants in a meeting
app.get('/api/group/:groupId/meeting/:meetingId/participants', async (req, res) => {
  try {
    const { groupId, meetingId } = req.params;

    if (!VIDEOSDK_API_KEY || !VIDEOSDK_SECRET) {
      return res.status(500).json({ error: 'VideoSDK credentials not configured' });
    }

    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { apikey: VIDEOSDK_API_KEY, permissions: ['allow_join', 'allow_mod'], version: 2 },
      VIDEOSDK_SECRET,
      { expiresIn: '24h', algorithm: 'HS256' }
    );

    const response = await fetch(`${VIDEOSDK_API_ENDPOINT}/v2/sessions/?roomId=${meetingId}`, {
      method: 'GET',
      headers: {
        'Authorization': token,
      },
    });

    const data = await response.json();

    res.json({
      success: true,
      groupId,
      meetingId,
      participants: data.data || [],
    });
  } catch (error) {
    console.error('Error fetching participants:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
  console.log(`VideoSDK configured: ${!!VIDEOSDK_API_KEY && !!VIDEOSDK_SECRET}`);
});
