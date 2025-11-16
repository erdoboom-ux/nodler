#!/bin/bash
# Build script for Agent 2: File I/O & Format Handlers

# Use the installed emsdk-npm package
export EMSDK=$(npm root)/emsdk-npm
export PATH="$EMSDK:$PATH"

# Verify emcc is available
if ! command -v emcc &> /dev/null; then
    echo "Error: emcc not found. Please ensure emsdk-npm is properly installed."
    exit 1
fi

EMCC_FLAGS="-O3 -s WASM=1 -s ALLOW_MEMORY_GROWTH=1 \
            -s EXPORTED_FUNCTIONS='[\"_malloc\", \"_free\", \"_load_png\", \"_load_jpeg\", \"_load_webp\", \"_load_tiff\", \"_load_bmp\", \"_save_png\", \"_save_jpeg\", \"_save_webp\", \"_save_tiff\", \"_convert_format\", \"_get_metadata\", \"_set_metadata\"]' \
            -s EXPORTED_RUNTIME_METHODS='[\"ccall\", \"cwrap\", \"UTF8ToString\", \"stringToUTF8\"]' \
            -s MODULARIZE=1 -s EXPORT_ES6=1"

echo "Building Agent 2: File I/O & Format Handlers WebAssembly module..."

emcc gimp/wasm/file-io.c \
     $EMCC_FLAGS \
     -o netlify/wasm/file-io.js

if [ $? -eq 0 ]; then
    echo "✓ Agent 2 build successful!"
    echo "Output: netlify/wasm/file-io.js and netlify/wasm/file-io.wasm"
else
    echo "✗ Agent 2 build failed!"
    exit 1
fi