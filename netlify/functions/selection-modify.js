
// Netlify Function: Modify Selection
// Agent 5: Selection & Paths API

const Module = require('../wasm/selection-paths.js');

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
      imageId, 
      modifyType = 0, // 0=grow, 1=shrink, 2=feather, 3=border
      radius = 5
    } = JSON.parse(event.body);

    if (!imageId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameter: imageId' })
      };
    }

    const result = wasm.ccall('modify_selection', 'number',
      ['number', 'number', 'number'],
      [imageId, modifyType, radius]
    );

    if (result < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to modify selection' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        message: 'Selection modified successfully'
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
