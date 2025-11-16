
// Netlify Function: Get Image Information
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
    const { imageId } = JSON.parse(event.body);

    if (!imageId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing imageId parameter' })
      };
    }

    const width = wasm.ccall('get_image_width', 'number', ['number'], [imageId]);
    const height = wasm.ccall('get_image_height', 'number', ['number'], [imageId]);

    if (width < 0 || height < 0) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'Image not found' })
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
