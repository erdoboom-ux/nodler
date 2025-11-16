
const Module = require('../wasm/filters.js');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const wasm = await Module();
    const { imageData, width, height, depth = 1.0, angle = 45.0 } = JSON.parse(event.body);

    if (!imageData || !width || !height) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters: imageData, width, height' })
      };
    }

    const result = wasm.ccall('apply_emboss', 'string', 
      ['string', 'number', 'number', 'number', 'number'], 
      [imageData, width, height, depth, angle]
    );

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: result
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to apply emboss effect', message: error.message })
    };
  }
};
