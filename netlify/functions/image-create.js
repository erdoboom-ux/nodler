
// Netlify Function: Create Image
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
    const { width, height, baseType, precision } = JSON.parse(event.body);

    // Validate inputs
    if (!width || !height || width <= 0 || height <= 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Invalid dimensions' })
      };
    }

    // Call WASM function
    const imageId = wasm.ccall('create_image', 'number', 
      ['number', 'number', 'number', 'number'], 
      [width, height, baseType || 0, precision || 150]
    );

    if (imageId < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to create image' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        imageId: imageId,
        width: width,
        height: height
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
