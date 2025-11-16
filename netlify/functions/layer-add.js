
// Netlify Function: Add Layer
// Agent 1: Core Image Processing API

const Module = require('../../dist/wasm/core-image.js');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const wasm = await Module();
    const { imageId, name, width, height, type, opacity } = JSON.parse(event.body);

    if (!imageId || !width || !height) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters' })
      };
    }

    const layerId = wasm.ccall('add_layer', 'number', 
      ['number', 'string', 'number', 'number', 'number', 'number'], 
      [imageId, name || 'Layer', width, height, type || 0, opacity || 100]
    );

    if (layerId < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to add layer' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        layerId: layerId
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
