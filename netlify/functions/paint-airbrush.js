
const Module = require('../wasm/paint-tools.js');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { drawableId, coordinates, pressure, rate, size, color } = JSON.parse(event.body);

    if (!drawableId || !coordinates || !color) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters: drawableId, coordinates, color' })
      };
    }

    const wasm = await Module();
    const coordsJson = JSON.stringify(coordinates);
    
    const result = wasm.ccall('apply_airbrush', 'number',
      ['number', 'string', 'number', 'number', 'number', 'number', 'number', 'number'],
      [drawableId, coordsJson, pressure || 50, rate || 50, size || 10,
       color.r, color.g, color.b]
    );

    if (result === 0) {
      return {
        statusCode: 200,
        body: JSON.stringify({ 
          success: true,
          message: 'Airbrush applied successfully' 
        })
      };
    } else {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to apply airbrush' })
      };
    }
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
