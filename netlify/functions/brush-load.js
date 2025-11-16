
const Module = require('../wasm/paint-tools.js');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { brushPath } = JSON.parse(event.body);

    if (!brushPath) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameter: brushPath' })
      };
    }

    const wasm = await Module();
    
    const brushId = wasm.ccall('load_brush', 'number',
      ['string'],
      [brushPath]
    );

    if (brushId !== -1) {
      return {
        statusCode: 200,
        body: JSON.stringify({ 
          success: true,
          brushId: brushId,
          message: 'Brush loaded successfully' 
        })
      };
    } else {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to load brush' })
      };
    }
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
