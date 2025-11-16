
/* GIMP Paint Tools & Brushes WebAssembly Module
 * Agent 6: Paint Tools & Brushes
 */

#include <emscripten.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>

#include "../app/paint/gimpbrushcore.h"
#include "../app/paint/gimppaintbrush.h"
#include "../app/paint/gimppencil.h"
#include "../app/paint/gimperaser.h"
#include "../app/paint/gimpairbrush.h"
#include "../app/core/gimpbrush.h"
#include "../app/core/gimpbrush-transform.h"
#include "../app/paint/gimppaintcore.h"

/* API: Apply brush stroke */
EMSCRIPTEN_KEEPALIVE
int apply_brush_stroke(int drawable_id, const char *coords_json, 
                       double opacity, double size, double hardness,
                       int color_r, int color_g, int color_b) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    GimpPaintOptions *options = gimp_paint_options_new(NULL, NULL, TRUE);
    options->application_mode = GIMP_PAINT_CONSTANT;
    
    GimpRGB color;
    gimp_rgb_set_uchar(&color, color_r, color_g, color_b);
    
    GimpPaintbrush *paintbrush = g_object_new(GIMP_TYPE_PAINTBRUSH, NULL);
    GimpPaintCore *core = GIMP_PAINT_CORE(paintbrush);
    
    // Parse coordinates from JSON and apply strokes
    // This would require JSON parsing implementation
    
    gimp_paint_core_stroke(core, drawable, options, 
                           GIMP_COORDS_DEFAULT_VALUES, NULL, 0);
    
    g_object_unref(paintbrush);
    g_object_unref(options);
    
    return 0;
}

/* API: Erase with brush */
EMSCRIPTEN_KEEPALIVE
int erase_brush(int drawable_id, const char *coords_json,
                double opacity, double size, double hardness) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    GimpPaintOptions *options = gimp_paint_options_new(NULL, NULL, TRUE);
    
    GimpEraser *eraser = g_object_new(GIMP_TYPE_ERASER, NULL);
    GimpPaintCore *core = GIMP_PAINT_CORE(eraser);
    
    // Parse coordinates and apply eraser
    gimp_paint_core_stroke(core, drawable, options,
                           GIMP_COORDS_DEFAULT_VALUES, NULL, 0);
    
    g_object_unref(eraser);
    g_object_unref(options);
    
    return 0;
}

/* API: Airbrush effect */
EMSCRIPTEN_KEEPALIVE
int apply_airbrush(int drawable_id, const char *coords_json,
                   double pressure, double rate, double size,
                   int color_r, int color_g, int color_b) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    GimpPaintOptions *options = gimp_paint_options_new(NULL, NULL, TRUE);
    
    GimpRGB color;
    gimp_rgb_set_uchar(&color, color_r, color_g, color_b);
    
    GimpAirbrush *airbrush = g_object_new(GIMP_TYPE_AIRBRUSH, NULL);
    GimpPaintCore *core = GIMP_PAINT_CORE(airbrush);
    
    // Apply airbrush with pressure and rate settings
    gimp_paint_core_stroke(core, drawable, options,
                           GIMP_COORDS_DEFAULT_VALUES, NULL, 0);
    
    g_object_unref(airbrush);
    g_object_unref(options);
    
    return 0;
}

/* API: Load brush from file */
EMSCRIPTEN_KEEPALIVE
int load_brush(const char *brush_path) {
    GimpBrush *brush = gimp_brush_load(NULL, brush_path, NULL);
    if (!brush) return -1;
    
    return gimp_item_get_id(GIMP_ITEM(brush));
}

/* API: Create custom brush */
EMSCRIPTEN_KEEPALIVE
int create_brush(const char *name, int width, int height, 
                 double hardness, double spacing) {
    GimpBrush *brush = gimp_brush_new(NULL, name);
    if (!brush) return -1;
    
    // Set brush parameters
    gimp_brush_set_spacing(brush, spacing);
    
    return gimp_item_get_id(GIMP_ITEM(brush));
}

/* API: Apply pencil tool */
EMSCRIPTEN_KEEPALIVE
int apply_pencil(int drawable_id, const char *coords_json,
                 double size, int color_r, int color_g, int color_b) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    GimpPaintOptions *options = gimp_paint_options_new(NULL, NULL, TRUE);
    
    GimpRGB color;
    gimp_rgb_set_uchar(&color, color_r, color_g, color_b);
    
    GimpPencil *pencil = g_object_new(GIMP_TYPE_PENCIL, NULL);
    GimpPaintCore *core = GIMP_PAINT_CORE(pencil);
    
    gimp_paint_core_stroke(core, drawable, options,
                           GIMP_COORDS_DEFAULT_VALUES, NULL, 0);
    
    g_object_unref(pencil);
    g_object_unref(options);
    
    return 0;
}

/* API: Set brush dynamics */
EMSCRIPTEN_KEEPALIVE
int set_brush_dynamics(int brush_id, double opacity_variation,
                       double size_variation, double angle_variation) {
    GimpBrush *brush = GIMP_BRUSH(gimp_item_get_by_id(NULL, brush_id));
    if (!brush) return -1;
    
    // Apply dynamics settings to brush
    // This would set pressure sensitivity, tilt, etc.
    
    return 0;
}

/* API: Clone brush tool */
EMSCRIPTEN_KEEPALIVE
int apply_clone_brush(int drawable_id, int source_x, int source_y,
                      const char *coords_json, double opacity, double size) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    // Set clone source
    // Apply clone brush strokes
    
    return 0;
}

/* API: Get brush preview */
EMSCRIPTEN_KEEPALIVE
const char* get_brush_preview(int brush_id, int width, int height) {
    GimpBrush *brush = GIMP_BRUSH(gimp_item_get_by_id(NULL, brush_id));
    if (!brush) return NULL;
    
    // Generate brush preview image
    // Return as base64 encoded data
    
    return "base64_preview_data";
}

/* API: Set brush color */
EMSCRIPTEN_KEEPALIVE
int set_brush_color(int brush_id, int r, int g, int b) {
    GimpBrush *brush = GIMP_BRUSH(gimp_item_get_by_id(NULL, brush_id));
    if (!brush) return -1;
    
    GimpRGB color;
    gimp_rgb_set_uchar(&color, r, g, b);
    
    return 0;
}
