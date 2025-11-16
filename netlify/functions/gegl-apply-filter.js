
// Netlify Function: Apply GEGL Filter
// Agent 1: Core Image Processing API

const Module = require('../../dist/wasm/core-image.js');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const wasm = await Module();
    const { drawableId, operation, params } = JSON.parse(event.body);

    if (!drawableId || !operation) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required parameters' })
      };
    }

    const paramsJson = params ? JSON.stringify(params) : '{}';

    const result = wasm.ccall('apply_gegl_filter', 'number', 
      ['number', 'string', 'string'], 
      [drawableId, operation, paramsJson]
    );

    if (result < 0) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to apply filter' })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        success: true,
        message: 'Filter applied successfully'
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
