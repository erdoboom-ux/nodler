
// Netlify Function: Curves Adjustment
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
      channel = 0, 
      curvePoints = '[]'
    } = JSON.parse(event.body);

    if (!drawableId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameter: drawableId' })
      };
    }

    const result = wasm.ccall('apply_curves', 'number',
      ['number', 'number', 'string'],
      [drawableId, channel, curvePoints]
    );

    if (result < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to apply curves' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        message: 'Curves applied successfully'
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
