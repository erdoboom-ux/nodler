
// Netlify Function: Create Path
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
    const { imageId, name = 'Path' } = JSON.parse(event.body);

    if (!imageId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameter: imageId' })
      };
    }

    const pathId = wasm.ccall('create_path', 'number',
      ['number', 'string'],
      [imageId, name]
    );

    if (pathId < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to create path' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        pathId: pathId,
        message: 'Path created successfully'
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
