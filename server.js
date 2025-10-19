
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());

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

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend server is running' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend server running on port ${PORT}`);
  console.log(`Test endpoints at http://0.0.0.0:${PORT}/api/health`);
});
# Test health check
curl http://localhost:3000/api/health

# Get token
curl http://localhost:3000/api/get-token

# Create meeting (replace YOUR_TOKEN with actual token from previous call)
curl -X POST http://localhost:3000/api/create-meeting \
  -H "Content-Type: application/json" \
  -d '{"token":"YOUR_TOKEN"}'

# Validate meeting (replace YOUR_TOKEN and YOUR_MEETING_ID)
curl -X POST http://localhost:3000/api/validate-meeting \
  -H "Content-Type: application/json" \
  -d '{"roomId":"YOUR_MEETING_ID","token":"YOUR_TOKEN"}'