
// Netlify Function: Bucket Fill
// Agent 5: Selection & Paths API

const Module = require('../wasm/selection-paths.js');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const wasm = await Module();
    const { 
      drawableId, 
      fillMode = 0,
      x, 
      y, 
      threshold = 15.0,
      sampleMerged = false,
      fillTransparent = false
    } = JSON.parse(event.body);

    if (!drawableId || x === undefined || y === undefined) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters: drawableId, x, y' })
      };
    }

    const result = wasm.ccall('bucket_fill', 'number',
      ['number', 'number', 'number', 'number', 'number', 'number', 'number'],
      [drawableId, fillMode, x, y, threshold, sampleMerged ? 1 : 0, fillTransparent ? 1 : 0]
    );

    if (result < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to bucket fill' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        message: 'Bucket fill applied successfully'
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
