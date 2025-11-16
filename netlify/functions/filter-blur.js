
const Module = require('../wasm/filters.js');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const wasm = await Module();
    const { imageData, width, height, radius = 5.0 } = JSON.parse(event.body);

    if (!imageData || !width || !height) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters: imageData, width, height' })
      };
    }

    const result = wasm.ccall('apply_gaussian_blur', 'string', 
      ['string', 'number', 'number', 'number'], 
      [imageData, width, height, radius]
    );

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: result
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to apply blur filter', message: error.message })
    };
  }
};
