
// Netlify Function: Create Selection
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
      imageId, 
      x = 0, 
      y = 0, 
      width, 
      height, 
      operation = 0,
      feather = false,
      featherRadius = 0
    } = JSON.parse(event.body);

    if (!imageId || !width || !height) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters: imageId, width, height' })
      };
    }

    const result = wasm.ccall('create_selection', 'number',
      ['number', 'number', 'number', 'number', 'number', 'number', 'number', 'number'],
      [imageId, x, y, width, height, operation, feather ? 1 : 0, featherRadius]
    );

    if (result < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to create selection' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        message: 'Selection created successfully'
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
