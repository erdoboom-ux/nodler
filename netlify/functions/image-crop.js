
// Netlify Function: Crop Image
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
    const { imageId, x, y, width, height } = JSON.parse(event.body);

    if (!imageId || width === undefined || height === undefined) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters' })
      };
    }

    const result = wasm.ccall('crop_image', 'number', 
      ['number', 'number', 'number', 'number', 'number'], 
      [imageId, x || 0, y || 0, width, height]
    );

    if (result < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to crop image' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        imageId: imageId
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
