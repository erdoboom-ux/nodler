
// Netlify Function: Color Balance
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
      transferMode = 0, 
      cyanRed = 0, 
      magentaGreen = 0, 
      yellowBlue = 0,
      preserveLuminosity = true 
    } = JSON.parse(event.body);

    if (!drawableId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameter: drawableId' })
      };
    }

    const result = wasm.ccall('adjust_color_balance', 'number',
      ['number', 'number', 'number', 'number', 'number', 'number'],
      [drawableId, transferMode, cyanRed, magentaGreen, yellowBlue, preserveLuminosity ? 1 : 0]
    );

    if (result < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to adjust color balance' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        message: 'Color balance adjusted successfully'
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
