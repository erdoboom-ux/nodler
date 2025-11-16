
// Netlify Function: Merge Layers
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
    const { imageId, layer1Id, layer2Id } = JSON.parse(event.body);

    if (!imageId || !layer1Id || !layer2Id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters' })
      };
    }

    const mergedLayerId = wasm.ccall('merge_layers', 'number', 
      ['number', 'number', 'number'], 
      [imageId, layer1Id, layer2Id]
    );

    if (mergedLayerId < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to merge layers' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        mergedLayerId: mergedLayerId
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
