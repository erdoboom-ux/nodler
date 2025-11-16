
// Netlify Function: Desaturate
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
      desaturateMode = 0 // 0=lightness, 1=luminosity, 2=average
    } = JSON.parse(event.body);

    if (!drawableId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameter: drawableId' })
      };
    }

    const result = wasm.ccall('desaturate', 'number',
      ['number', 'number'],
      [drawableId, desaturateMode]
    );

    if (result < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to desaturate' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        message: 'Image desaturated successfully'
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
