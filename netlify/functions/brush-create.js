
const Module = require('../wasm/paint-tools.js');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { name, width, height, hardness, spacing } = JSON.parse(event.body);

    if (!name) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameter: name' })
      };
    }

    const wasm = await Module();
    
    const brushId = wasm.ccall('create_brush', 'number',
      ['string', 'number', 'number', 'number', 'number'],
      [name, width || 50, height || 50, hardness || 0.5, spacing || 10]
    );

    if (brushId !== -1) {
      return {
        statusCode: 200,
        body: JSON.stringify({ 
          success: true,
          brushId: brushId,
          message: 'Custom brush created successfully' 
        })
      };
    } else {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to create brush' })
      };
    }
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
