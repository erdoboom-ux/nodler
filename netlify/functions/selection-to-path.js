
// Netlify Function: Convert Selection to Path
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
    const { imageId } = JSON.parse(event.body);

    if (!imageId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameter: imageId' })
      };
    }

    const pathId = wasm.ccall('selection_to_path', 'number',
      ['number'],
      [imageId]
    );

    if (pathId < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to convert selection to path' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        pathId: pathId,
        message: 'Selection converted to path successfully'
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
