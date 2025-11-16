
/* GIMP Selection & Paths WebAssembly Module
 * Agent 5: Selection & Paths
 */

#include <emscripten.h>
#include <stdlib.h>
#include <string.h>

#include "../app/core/gimpselection.h"
#include "../app/core/gimpchannel-select.h"
#include "../app/path/gimppath.h"
#include "../app/path/gimpbezierstroke.h"
#include "../app/core/gimpdrawable-bucket-fill.h"
#include "../app/core/gimpchannel-combine.h"

/* API: Create selection */
EMSCRIPTEN_KEEPALIVE
int create_selection(int image_id, int x, int y, int width, int height, 
                     int operation, int feather, double feather_radius) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    
    GimpChannel *selection = gimp_image_get_mask(image);
    if (!selection) return -1;
    
    gimp_channel_select_rectangle(selection,
                                   (GimpChannelOps)operation,
                                   x, y, width, height,
                                   feather,
                                   feather_radius);
    
    return 0;
}

/* API: Modify selection (grow, shrink, feather) */
EMSCRIPTEN_KEEPALIVE
int modify_selection(int image_id, int modify_type, double radius) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    
    GimpChannel *selection = gimp_image_get_mask(image);
    if (!selection) return -1;
    
    switch (modify_type) {
        case 0: // Grow
            gimp_channel_grow(selection, radius, FALSE);
            break;
        case 1: // Shrink
            gimp_channel_shrink(selection, radius, FALSE, FALSE);
            break;
        case 2: // Feather
            gimp_channel_feather(selection, radius, radius, FALSE);
            break;
        case 3: // Border
            gimp_channel_border(selection, radius, GIMP_CHANNEL_BORDER_STYLE_SMOOTH, 
                              FALSE, 0);
            break;
        default:
            return -1;
    }
    
    return 0;
}

/* API: Convert selection to path */
EMSCRIPTEN_KEEPALIVE
int selection_to_path(int image_id) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    
    GimpChannel *selection = gimp_image_get_mask(image);
    if (!selection) return -1;
    
    GimpPath *path = gimp_path_from_boundary(image, selection, NULL);
    if (!path) return -1;
    
    gimp_image_add_path(image, path, NULL, -1, TRUE);
    
    return gimp_item_get_id(GIMP_ITEM(path));
}

/* API: Create path */
EMSCRIPTEN_KEEPALIVE
int create_path(int image_id, const char *name) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    
    GimpPath *path = gimp_path_new(image, name ? name : "Path");
    if (!path) return -1;
    
    gimp_image_add_path(image, path, NULL, -1, TRUE);
    
    return gimp_item_get_id(GIMP_ITEM(path));
}

/* API: Add bezier stroke to path */
EMSCRIPTEN_KEEPALIVE
int add_bezier_stroke(int path_id, const char *points_json) {
    GimpPath *path = GIMP_PATH(gimp_item_get_by_id(NULL, path_id));
    if (!path) return -1;
    
    // Parse JSON points and create bezier stroke
    // This would require JSON parsing implementation
    GimpStroke *stroke = gimp_bezier_stroke_new_from_coords(NULL, 0, FALSE);
    if (!stroke) return -1;
    
    gimp_path_stroke_add(path, stroke);
    
    return 0;
}

/* API: Stroke path */
EMSCRIPTEN_KEEPALIVE
int stroke_path(int image_id, int path_id, int drawable_id, 
                double width, int line_cap, int line_join) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    GimpPath *path = GIMP_PATH(gimp_item_get_by_id(NULL, path_id));
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    
    if (!image || !path || !drawable) return -1;
    
    GimpStrokeOptions *options = gimp_stroke_options_new(NULL, NULL, TRUE);
    options->width = width;
    options->cap_style = (GimpCapStyle)line_cap;
    options->join_style = (GimpJoinStyle)line_join;
    
    gimp_item_stroke(GIMP_ITEM(path), drawable, NULL, options, 
                     NULL, TRUE, NULL);
    
    g_object_unref(options);
    
    return 0;
}

/* API: Bucket fill */
EMSCRIPTEN_KEEPALIVE
int bucket_fill(int drawable_id, int fill_mode, int x, int y, 
                double threshold, int sample_merged, int fill_transparent) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    GimpFillOptions *options = gimp_fill_options_new(NULL, NULL, TRUE);
    
    gimp_drawable_bucket_fill(drawable,
                              (GimpBucketFillMode)fill_mode,
                              GIMP_LAYER_MODE_NORMAL,
                              100.0,
                              threshold,
                              sample_merged,
                              fill_transparent,
                              GIMP_SELECT_CRITERION_COMPOSITE,
                              x, y);
    
    g_object_unref(options);
    
    return 0;
}

/* API: Select by color */
EMSCRIPTEN_KEEPALIVE
int select_by_color(int image_id, int drawable_id, int x, int y, 
                    double threshold, int operation, int feather, double feather_radius) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    
    if (!image || !drawable) return -1;
    
    GimpChannel *selection = gimp_image_get_mask(image);
    if (!selection) return -1;
    
    gimp_channel_select_by_color(selection,
                                  drawable,
                                  TRUE, // sample merged
                                  NULL, // color (pick from x,y)
                                  threshold,
                                  feather,
                                  feather_radius,
                                  (GimpChannelOps)operation);
    
    return 0;
}

/* API: Select ellipse */
EMSCRIPTEN_KEEPALIVE
int select_ellipse(int image_id, int x, int y, int width, int height,
                   int operation, int feather, double feather_radius) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    
    GimpChannel *selection = gimp_image_get_mask(image);
    if (!selection) return -1;
    
    gimp_channel_select_ellipse(selection,
                                (GimpChannelOps)operation,
                                x, y, width, height,
                                feather,
                                feather_radius);
    
    return 0;
}

/* API: Invert selection */
EMSCRIPTEN_KEEPALIVE
int invert_selection(int image_id) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    
    GimpChannel *selection = gimp_image_get_mask(image);
    if (!selection) return -1;
    
    gimp_channel_invert(selection, FALSE);
    
    return 0;
}

/* API: Clear selection */
EMSCRIPTEN_KEEPALIVE
int clear_selection(int image_id) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    
    gimp_selection_clear(GIMP_SELECTION(gimp_image_get_mask(image)), NULL);
    
    return 0;
}

/* API: Select all */
EMSCRIPTEN_KEEPALIVE
int select_all(int image_id) {
    GimpImage *image = gimp_image_get_by_id(NULL, image_id);
    if (!image) return -1;
    
    gimp_selection_all(GIMP_SELECTION(gimp_image_get_mask(image)), NULL);
    
    return 0;
}
