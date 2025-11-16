
#!/bin/bash
# Build script for Agent 1: Core Image Processing & GEGL Backend
# Compiles C/C++ to WebAssembly using Emscripten

# Ensure we're in the project root
cd "$(dirname "$0")/.."

# Install emsdk-npm if not already installed
if [ ! -d "node_modules/emsdk-npm" ]; then
    echo "Installing emsdk-npm..."
    npm install emsdk-npm
fi

# Use the installed emsdk-npm package
export EMSDK="$(pwd)/node_modules/emsdk-npm"
export PATH="$EMSDK:$PATH"

# Activate emsdk
if [ -f "$EMSDK/emsdk" ]; then
    echo "Activating Emscripten SDK..."
    cd "$EMSDK"
    ./emsdk install latest
    ./emsdk activate latest
    source ./emsdk_env.sh
    cd -
fi

# Verify emcc is available
if ! command -v emcc &> /dev/null; then
    echo "Error: emcc not found. Installing Emscripten via emsdk..."
    cd "$EMSDK"
    ./emsdk install latest
    ./emsdk activate latest
    source ./emsdk_env.sh
    cd -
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
SOURCES="wasm/core-image.c \
         app/core/gimpimage.c \
         app/core/gimpdrawable.c \
         app/core/gimplayer.c \
         app/core/gimpchannel.c \
         app/core/gimp-edit.c \
         app/gegl/gimp-gegl-loops.cc \
         app/gegl/gimp-gegl-apply-operation.c"

# Output directory
mkdir -p dist/wasm

# Compile to WebAssembly
echo "Compiling Agent 1: Core Image Processing module..."
emcc $SOURCES $INCLUDES $EMCC_FLAGS -o dist/wasm/core-image.js

echo "Build complete! Output: dist/wasm/core-image.js and core-image.wasm"
