
#!/bin/bash
# Build script for Agent 1: Core Image Processing & GEGL Backend
# Compiles C/C++ to WebAssembly using Emscripten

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
