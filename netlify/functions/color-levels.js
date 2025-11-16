
// Netlify Function: Levels Adjustment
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
      lowInput = 0, 
      highInput = 255, 
      gamma = 1.0,
      lowOutput = 0,
      highOutput = 255
    } = JSON.parse(event.body);

    if (!drawableId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameter: drawableId' })
      };
    }

    const result = wasm.ccall('adjust_levels', 'number',
      ['number', 'number', 'number', 'number', 'number', 'number', 'number'],
      [drawableId, channel, lowInput, highInput, gamma, lowOutput, highOutput]
    );

    if (result < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to adjust levels' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        message: 'Levels adjusted successfully'
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
