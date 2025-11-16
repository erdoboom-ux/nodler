#!/bin/bash
# Build script for Agent 5: Selection & Paths

# Install and activate Emscripten if not already done
if [ ! -f "../emsdk/upstream/emscripten/emcc" ]; then
    echo "Installing Emscripten SDK..."
    cd ../emsdk
    python3 emsdk.py install latest
    python3 emsdk.py activate latest
    cd ../gimp
fi

# Source Emscripten environment
source ../emsdk/emsdk_env.sh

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