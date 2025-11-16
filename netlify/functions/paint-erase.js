
const Module = require('../wasm/paint-tools.js');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { drawableId, coordinates, opacity, size, hardness } = JSON.parse(event.body);

    if (!drawableId || !coordinates) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters: drawableId, coordinates' })
      };
    }

    const wasm = await Module();
    const coordsJson = JSON.stringify(coordinates);
    
    const result = wasm.ccall('erase_brush', 'number',
      ['number', 'string', 'number', 'number', 'number'],
      [drawableId, coordsJson, opacity || 100, size || 10, hardness || 0.5]
    );

    if (result === 0) {
      return {
        statusCode: 200,
        body: JSON.stringify({ 
          success: true,
          message: 'Eraser applied successfully' 
        })
      };
    } else {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to apply eraser' })
      };
    }
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
