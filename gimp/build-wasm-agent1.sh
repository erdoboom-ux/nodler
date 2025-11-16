
#!/bin/bash
# Build script for Agent 1: Core Image Processing & GEGL Backend
# Compiles C/C++ to WebAssembly using Emscripten

# Ensure we're in the gimp directory
cd "$(dirname "$0")"

# Use the emsdk directory that's already in the project
EMSDK_DIR="$(pwd)/../emsdk"

if [ ! -d "$EMSDK_DIR" ]; then
    echo "Error: emsdk directory not found at $EMSDK_DIR"
    exit 1
fi

# Set up Emscripten environment by sourcing emsdk_env.sh
echo "Setting up Emscripten environment..."
cd "$EMSDK_DIR"

# Install and activate latest emsdk if not already done
if [ ! -f ".emsdk_version" ]; then
    echo "Installing Emscripten SDK..."
    ./emsdk install latest
    ./emsdk activate latest
    touch .emsdk_version
fi

# Source the environment
source ./emsdk_env.sh

cd -

# Verify emcc is available
if ! command -v emcc &> /dev/null; then
    echo "Error: emcc command not found. Please install Emscripten SDK manually."
    echo "Run: cd ../emsdk && ./emsdk install latest && ./emsdk activate latest"
    exit 1
fi

echo "Using emcc at: $(which emcc)"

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
emcc $SOURCES $INCLUDES $EMCC_FLAGS -o ../dist/wasm/core-image.js

if [ $? -eq 0 ]; then
    echo "✓ Build complete! Output: ../dist/wasm/core-image.js and core-image.wasm"
else
    echo "✗ Build failed!"
    exit 1
fi
