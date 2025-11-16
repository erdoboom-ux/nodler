
const Module = require('../wasm/filters.js');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const wasm = await Module();
    const { imageData, width, height, maskSize = 7 } = JSON.parse(event.body);

    if (!imageData || !width || !height) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters: imageData, width, height' })
      };
    }

    const result = wasm.ccall('apply_oil_paint', 'string', 
      ['string', 'number', 'number', 'number'], 
      [imageData, width, height, maskSize]
    );

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: result
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to apply oil paint effect', message: error.message })
    };
  }
};
