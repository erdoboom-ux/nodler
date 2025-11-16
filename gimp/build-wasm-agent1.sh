
#!/bin/bash
# Build script for Agent 1: Core Image Processing & GEGL Backend
# Compiles C/C++ to WebAssembly using Emscripten

# Ensure we're in the gimp directory
cd "$(dirname "$0")"

# Use emsdk-npm which is already installed
EMSDK_DIR="$(pwd)/../node_modules/emsdk-npm"

if [ ! -d "$EMSDK_DIR" ]; then
    echo "Error: emsdk-npm not found. Installing..."
    cd ..
    npm install emsdk-npm
    cd gimp
fi

# Set up Emscripten environment
export EMSDK="$EMSDK_DIR"
export EM_CONFIG="$HOME/.emscripten"

# Use the emcc from emsdk-npm
EMCC="$EMSDK_DIR/bin/emcc"

# Check if emcc exists
if [ ! -f "$EMCC" ]; then
    echo "Error: emcc not found at $EMCC"
    echo "Installing Emscripten SDK..."
    
    # Install emsdk if not present
    cd "$EMSDK_DIR"
    if [ -f "./emsdk" ]; then
        ./emsdk install latest
        ./emsdk activate latest
    fi
    cd -
fi

# Try to use emcc from PATH if the npm version doesn't work
if ! command -v emcc &> /dev/null; then
    echo "Warning: emcc not found in PATH, trying npm version..."
    EMCC="$EMSDK_DIR/bin/emcc"
fi

EMCC_FLAGS="-O3 -s WASM=1 -s ALLOW_MEMORY_GROWTH=1 \
            -s EXPORTED_FUNCTIONS='[\"_malloc\", \"_free\", \
            \"_create_image\", \"_resize_image\", \"_crop_image\", \
            \"_add_layer\", \"_merge_layers\", \"_apply_gegl_filter\", \
            \"_copy_drawable\", \"_paste_drawable\", \"_cut_drawable\", \
            \"_get_image_width\", \"_get_image_height\"]' \
            -s EXPORTED_RUNTIME_METHODS='[\"ccall\", \"cwrap\"]' \
            -s MODULARIZE=1 -s EXPORT_ES6=1 \
            -s USE_WEBGL=1"

# Include paths
INCLUDES="-I./app -I./app/core -I./app/gegl -I./libgimpbase -I./libgimpcolor"

# Source files
SOURCES="../wasm/core-image.c"

# Output directory
mkdir -p ../dist/wasm

# Compile to WebAssembly
echo "Compiling Agent 1: Core Image Processing module..."

# Use emcc command
if command -v emcc &> /dev/null; then
    emcc $SOURCES $INCLUDES $EMCC_FLAGS -o ../dist/wasm/core-image.js
else
    echo "Error: emcc command not found. Please install Emscripten SDK manually."
    exit 1
fi

echo "Build complete! Output: ../dist/wasm/core-image.js and core-image.wasm"
