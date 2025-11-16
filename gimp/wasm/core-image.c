
/* GIMP Core Image WebAssembly Module
 * Agent 1: Core Image Processing & GEGL Backend
 */

#include <emscripten.h>
#include <stdlib.h>
#include <string.h>

#include "../app/core/gimpimage.h"
#include "../app/core/gimpdrawable.h"
#include "../app/core/gimplayer.h"
#include "../app/core/gimpchannel.h"
#include "../app/core/gimp-edit.h"
#include "../app/gegl/gimp-gegl-loops.h"
#include "../app/gegl/gimp-gegl-apply-operation.h"

/* API: Create new image */
EMSCRIPTEN_KEEPALIVE
int create_image(int width, int height, int base_type, int precision) {
    GimpImage *image = gimp_image_new(NULL, width, height, 
                                      (GimpImageBaseType)base_type,
                                      (GimpPrecision)precision);
    if (!image) return -1;
    return gimp_item_get_id(GIMP_ITEM(image));
}

/* API: Resize image */
EMSCRIPTEN_KEEPALIVE
int resize_image(int image_id, int new_width, int new_height) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    
    gimp_image_resize(image, NULL, new_width, new_height, 0, 0, NULL);
    return 0;
}

/* API: Crop image */
EMSCRIPTEN_KEEPALIVE
int crop_image(int image_id, int x, int y, int width, int height) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    
    gimp_image_crop(image, NULL, GIMP_CROP_INTERSECT, x, y, width, height, TRUE);
    return 0;
}

/* API: Add layer */
EMSCRIPTEN_KEEPALIVE
int add_layer(int image_id, const char *name, int width, int height, 
              int type, int opacity) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    
    GimpLayer *layer = gimp_layer_new(image, width, height,
                                      gimp_image_get_layer_format(image, TRUE),
                                      name, opacity, GIMP_LAYER_MODE_NORMAL);
    if (!layer) return -1;
    
    gimp_image_add_layer(image, layer, NULL, -1, TRUE);
    return gimp_item_get_id(GIMP_ITEM(layer));
}

/* API: Merge layers */
EMSCRIPTEN_KEEPALIVE
int merge_layers(int image_id, int layer1_id, int layer2_id) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    
    GimpLayer *layer1 = GIMP_LAYER(gimp_item_get_by_id(NULL, layer1_id));
    GimpLayer *layer2 = GIMP_LAYER(gimp_item_get_by_id(NULL, layer2_id));
    
    if (!layer1 || !layer2) return -1;
    
    GimpLayer *merged = gimp_image_merge_down(image, layer1, 
                                              GIMP_MERGE_NORMAL, NULL);
    if (!merged) return -1;
    
    return gimp_item_get_id(GIMP_ITEM(merged));
}

/* API: Apply GEGL filter */
EMSCRIPTEN_KEEPALIVE
int apply_gegl_filter(int drawable_id, const char *operation_name,
                      const char *params_json) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    GeglNode *node = gegl_node_new_child(NULL,
                                         "operation", operation_name,
                                         NULL);
    if (!node) return -1;
    
    GeglBuffer *src_buffer = gimp_drawable_get_buffer(drawable);
    GeglBuffer *dest_buffer = gegl_buffer_new(gegl_buffer_get_extent(src_buffer),
                                              gegl_buffer_get_format(src_buffer));
    
    gimp_gegl_apply_operation(src_buffer, NULL, NULL, node, dest_buffer, NULL, FALSE);
    
    gimp_drawable_set_buffer(drawable, TRUE, "Apply GEGL Filter", dest_buffer);
    
    g_object_unref(node);
    g_object_unref(dest_buffer);
    
    return 0;
}

/* API: Copy operation */
EMSCRIPTEN_KEEPALIVE
int copy_drawable(int image_id, int drawable_id) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    
    if (!image || !drawable) return -1;
    
    GList *drawables = g_list_append(NULL, drawable);
    GimpObject *buffer = gimp_edit_copy(image, drawables, NULL, FALSE, NULL);
    g_list_free(drawables);
    
    if (!buffer) return -1;
    return 0;
}

/* API: Paste operation */
EMSCRIPTEN_KEEPALIVE
int paste_drawable(int image_id, int drawable_id) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    
    if (!image || !drawable) return -1;
    
    GList *layers = gimp_edit_paste(image, drawable, NULL, 
                                    GIMP_PASTE_TYPE_FLOATING, -1, -1, -1, -1);
    if (!layers) return -1;
    
    g_list_free(layers);
    return 0;
}

/* API: Cut operation */
EMSCRIPTEN_KEEPALIVE
int cut_drawable(int image_id, int drawable_id) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    
    if (!image || !drawable) return -1;
    
    GList *drawables = g_list_append(NULL, drawable);
    GimpObject *buffer = gimp_edit_cut(image, drawables, NULL, NULL);
    g_list_free(drawables);
    
    if (!buffer) return -1;
    return 0;
}

/* API: Get image width */
EMSCRIPTEN_KEEPALIVE
int get_image_width(int image_id) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    return gimp_image_get_width(image);
}

/* API: Get image height */
EMSCRIPTEN_KEEPALIVE
int get_image_height(int image_id) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    return gimp_image_get_height(image);
}
