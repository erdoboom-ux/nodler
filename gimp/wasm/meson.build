
# GIMP WebAssembly modules build configuration
# Agent 1: Core Image Processing & GEGL Backend

core_image_sources = [
  'core-image.c',
  '../app/core/gimpimage.c',
  '../app/core/gimpdrawable.c',
  '../app/core/gimplayer.c',
  '../app/core/gimpchannel.c',
  '../app/core/gimp-edit.c',
  '../app/gegl/gimp-gegl-loops.cc',
  '../app/gegl/gimp-gegl-apply-operation.c',
]

core_image_includes = [
  include_directories('../app'),
  include_directories('../app/core'),
  include_directories('../app/gegl'),
]

# This would be used with Emscripten compiler
# The actual compilation would be done via emcc
# See build-wasm.sh script for compilation
