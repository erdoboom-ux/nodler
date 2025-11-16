
const Module = require('../wasm/filters.js');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const wasm = await Module();
    const { imageData, width, height, amount = 0.5, noiseType = 0 } = JSON.parse(event.body);

    if (!imageData || !width || !height) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters: imageData, width, height' })
      };
    }

    const result = wasm.ccall('add_noise', 'string', 
      ['string', 'number', 'number', 'number', 'number'], 
      [imageData, width, height, amount, noiseType]
    );

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: result
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to add noise', message: error.message })
    };
  }
};
