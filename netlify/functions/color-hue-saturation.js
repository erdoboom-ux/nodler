
// Netlify Function: Hue/Saturation
// Agent 3: Color Operations & Transformations

const Module = require('../wasm/color-ops.js');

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
      drawableId, 
      hueChannel = 0, 
      hue = 0, 
      saturation = 0, 
      lightness = 0,
      overlap = 0 
    } = JSON.parse(event.body);

    if (!drawableId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameter: drawableId' })
      };
    }

    const result = wasm.ccall('adjust_hue_saturation', 'number',
      ['number', 'number', 'number', 'number', 'number', 'number'],
      [drawableId, hueChannel, hue, saturation, lightness, overlap]
    );

    if (result < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to adjust hue/saturation' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        message: 'Hue/saturation adjusted successfully'
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
