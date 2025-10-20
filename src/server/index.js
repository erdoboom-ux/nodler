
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

    const jwt = require('jsonwebtoken');
    const payload = {
      apikey: VIDEOSDK_API_KEY,
      permissions: ['allow_join', 'allow_mod'],
      version: 2,
    };

    const token = jwt.sign(payload, VIDEOSDK_SECRET, {
      expiresIn: '24h',
      algorithm: 'HS256'
    });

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

    console.log(`[CREATE-MEETING] Request received for group: ${groupId}, callType: ${callType}`);

    if (!VIDEOSDK_API_KEY || !VIDEOSDK_SECRET) {
      console.error('[CREATE-MEETING] Missing VideoSDK credentials');
      return res.status(500).json({ error: 'VideoSDK credentials not configured' });
    }

    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { apikey: VIDEOSDK_API_KEY, permissions: ['allow_join', 'allow_mod'], version: 2 },
      VIDEOSDK_SECRET,
      { expiresIn: '24h', algorithm: 'HS256' }
    );

    console.log(`[CREATE-MEETING] Full token: ${token}`);
    console.log(`[CREATE-MEETING] Token length: ${token.length}`);
    console.log(`[CREATE-MEETING] Calling VideoSDK API at: ${VIDEOSDK_API_ENDPOINT}/v2/rooms`);

    const requestHeaders = {
      'Authorization': token,
      'Content-Type': 'application/json',
    };
    console.log(`[CREATE-MEETING] Request headers:`, JSON.stringify(requestHeaders, null, 2));

    const response = await fetch(`${VIDEOSDK_API_ENDPOINT}/v2/rooms`, {
      method: 'POST',
      headers: requestHeaders,
      body: JSON.stringify({}),
    });

    console.log(`[CREATE-MEETING] VideoSDK API response status: ${response.status}`);
    console.log(`[CREATE-MEETING] VideoSDK API response statusText: ${response.statusText}`);
    console.log(`[CREATE-MEETING] VideoSDK API response headers:`, JSON.stringify([...response.headers.entries()], null, 2));

    const responseText = await response.text();
    console.log(`[CREATE-MEETING] Raw response body:`, responseText);
    console.log(`[CREATE-MEETING] Response body length:`, responseText.length);

    let data;
    try {
      data = JSON.parse(responseText);
      console.log(`[CREATE-MEETING] Parsed response data:`, JSON.stringify(data, null, 2));
    } catch (e) {
      console.error(`[CREATE-MEETING] Failed to parse response as JSON:`, e.message);
      console.error(`[CREATE-MEETING] Response was not valid JSON. Status: ${response.status}`);
      console.error(`[CREATE-MEETING] Raw response text:`, responseText);
      return res.status(500).json({ 
        error: 'Invalid API response', 
        details: responseText,
        status: response.status 
      });
    }

    // Check if the API returned an error
    if (!response.ok) {
      console.error(`[CREATE-MEETING] ❌ VideoSDK API returned error. Status: ${response.status}`);
      console.error(`[CREATE-MEETING] ❌ Error details:`, JSON.stringify(data, null, 2));
      console.error(`[CREATE-MEETING] ❌ Request was: POST ${VIDEOSDK_API_ENDPOINT}/v2/rooms`);
      console.error(`[CREATE-MEETING] ❌ Token used (first 50 chars): ${token.substring(0, 50)}...`);
      return res.status(response.status).json({ 
        error: 'VideoSDK API error', 
        details: data,
        status: response.status,
        videosdk_error: data
      });
    }

    if (data.roomId) {
      console.log(`[CREATE-MEETING] Meeting created successfully: ${data.roomId}`);
      res.json({
        success: true,
        meetingId: data.roomId,
        token,
        groupId,
        callType,
        message: `${callType === 'audio' ? 'Voice' : 'Video'} call created successfully`,
      });
    } else {
      console.error('[CREATE-MEETING] VideoSDK API error:', data);
      res.status(400).json({ error: data.error || 'Failed to create meeting', details: data });
    }
  } catch (error) {
    console.error('[CREATE-MEETING] Exception caught:', error.message);
    console.error('[CREATE-MEETING] Stack trace:', error.stack);
    res.status(500).json({ error: 'Internal server error', message: error.message, stack: error.stack });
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
  console.log(`API Endpoints available:`);
  console.log(`  POST /api/group/:groupId/create-meeting`);
  console.log(`  GET  /api/group/:groupId/validate-meeting/:meetingId`);
  console.log(`  POST /api/group/:groupId/end-meeting/:meetingId`);
  console.log(`  GET  /api/group/:groupId/meeting/:meetingId/participants`);
  console.log(`  GET  /get-token`);
  console.log(`  GET  /health`);
});
