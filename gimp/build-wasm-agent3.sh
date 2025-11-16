
#!/bin/bash
# Build script for Agent 3: Color Operations & Transformations

# Install and activate Emscripten if not already done
if [ ! -f "../emsdk/emsdk" ]; then
    echo "Installing Emscripten SDK..."
    cd ../emsdk
    ./emsdk install latest
    ./emsdk activate latest
    cd ../gimp
fi

# Source Emscripten environment
source ../emsdk/emsdk_env.sh

EMCC_FLAGS="-O3 -s WASM=1 -s ALLOW_MEMORY_GROWTH=1 \
            -s EXPORTED_FUNCTIONS='[\"_malloc\", \"_free\", \
            \"_adjust_color_balance\", \"_adjust_hue_saturation\", \
            \"_adjust_levels\", \"_apply_curves\", \"_desaturate\", \
            \"_invert_colors\", \"_auto_levels\", \
            \"_adjust_brightness_contrast\", \"_colorize\", \"_posterize\"]' \
            -s EXPORTED_RUNTIME_METHODS='[\"ccall\", \"cwrap\"]' \
            -s MODULARIZE=1 -s EXPORT_ES6=1"

echo "Building Agent 3: Color Operations & Transformations module..."

emcc gimp/wasm/color-ops.c \
     $EMCC_FLAGS \
     -o netlify/wasm/color-ops.js

if [ $? -eq 0 ]; then
    echo "✓ Agent 3 build successful!"
    echo "Output: netlify/wasm/color-ops.js and netlify/wasm/color-ops.wasm"
else
    echo "✗ Agent 3 build failed!"
    exit 1
fi
