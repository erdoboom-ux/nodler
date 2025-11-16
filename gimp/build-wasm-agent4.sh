#!/bin/bash
# Build script for Agent 4: Filters & Effects
# Compiles C/C++ to WebAssembly using Emscripten

# Use the installed emsdk-npm package
export EMSDK=$(npm root)/emsdk-npm
export PATH="$EMSDK:$PATH"

# Verify emcc is available
if ! command -v emcc &> /dev/null; then
    echo "Error: emcc not found. Please ensure emsdk-npm is properly installed."
    exit 1
fi

EMCC_FLAGS="-O3 -s WASM=1 -s ALLOW_MEMORY_GROWTH=1 \
            -s EXPORTED_FUNCTIONS='[\"_malloc\", \"_free\", \
            \"_apply_gaussian_blur\", \"_apply_sharpen\", \
            \"_apply_edge_detect\", \"_add_noise\", \"_apply_emboss\", \
            \"_apply_oil_paint\", \"_apply_posterize\", \
            \"_apply_motion_blur\", \"_apply_pixelate\", \"_apply_median_filter\"]' \
            -s EXPORTED_RUNTIME_METHODS='[\"ccall\", \"cwrap\"]' \
            -s MODULARIZE=1 -s EXPORT_ES6=1"

echo "Building Agent 4: Filters & Effects module..."

emcc gimp/wasm/filters.c \
     $EMCC_FLAGS \
     -o netlify/wasm/filters.js

if [ $? -eq 0 ]; then
    echo "✓ Agent 4 build successful!"
    echo "Output: netlify/wasm/filters.js and netlify/wasm/filters.wasm"
else
    echo "✗ Agent 4 build failed!"
    exit 1
fi