#!/bin/bash
# Build script for Agent 6: Paint Tools & Brushes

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
            \"_apply_brush_stroke\", \"_erase_brush\", \
            \"_apply_airbrush\", \"_load_brush\", \"_create_brush\", \
            \"_apply_pencil\", \"_set_brush_dynamics\", \
            \"_apply_clone_brush\", \"_get_brush_preview\", \
            \"_set_brush_color\"]' \
            -s EXPORTED_RUNTIME_METHODS='[\"ccall\", \"cwrap\"]' \
            -s MODULARIZE=1 -s EXPORT_ES6=1"

echo "Building Agent 6: Paint Tools & Brushes module..."

emcc gimp/wasm/paint-tools.c \
     $EMCC_FLAGS \
     -o netlify/wasm/paint-tools.js

if [ $? -eq 0 ]; then
    echo "✓ Agent 6 build successful!"
    echo "Output: netlify/wasm/paint-tools.js and netlify/wasm/paint-tools.wasm"
else
    echo "✗ Agent 6 build failed!"
    exit 1
fi