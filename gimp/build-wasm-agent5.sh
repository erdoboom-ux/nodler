#!/bin/bash
# Build script for Agent 5: Selection & Paths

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
            \"_create_selection\", \"_modify_selection\", \
            \"_selection_to_path\", \"_create_path\", \"_add_bezier_stroke\", \
            \"_stroke_path\", \"_bucket_fill\", \"_select_by_color\", \
            \"_select_ellipse\", \"_invert_selection\", \
            \"_clear_selection\", \"_select_all\"]' \
            -s EXPORTED_RUNTIME_METHODS='[\"ccall\", \"cwrap\"]' \
            -s MODULARIZE=1 -s EXPORT_ES6=1"

echo "Building Agent 5: Selection & Paths module..."

emcc gimp/wasm/selection-paths.c \
     $EMCC_FLAGS \
     -o netlify/wasm/selection-paths.js

if [ $? -eq 0 ]; then
    echo "✓ Agent 5 build successful!"
    echo "Output: netlify/wasm/selection-paths.js and netlify/wasm/selection-paths.wasm"
else
    echo "✗ Agent 5 build failed!"
    exit 1
fi