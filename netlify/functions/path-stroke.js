
// Netlify Function: Stroke Path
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
      pathId, 
      drawableId, 
      width = 1.0,
      lineCap = 0,
      lineJoin = 0
    } = JSON.parse(event.body);

    if (!imageId || !pathId || !drawableId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters: imageId, pathId, drawableId' })
      };
    }

    const result = wasm.ccall('stroke_path', 'number',
      ['number', 'number', 'number', 'number', 'number', 'number'],
      [imageId, pathId, drawableId, width, lineCap, lineJoin]
    );

    if (result < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to stroke path' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        message: 'Path stroked successfully'
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
