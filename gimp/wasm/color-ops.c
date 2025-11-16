
/* GIMP Color Operations WebAssembly Module
 * Agent 3: Color Operations & Transformations
 */

#include <emscripten.h>
#include <stdlib.h>
#include <string.h>

#include "../app/operations/gimpoperationcolorbalance.h"
#include "../app/operations/gimpoperationhuesaturation.h"
#include "../app/operations/gimpoperationlevels.h"
#include "../app/operations/gimpoperationcurves.h"
#include "../app/operations/gimpoperationdesaturate.h"
#include "../app/core/gimpdrawable-color.h"
#include "../libgimpcolor/gimpcolor.h"
#include "../libgimpcolor/gimpcolorprofile.h"

/* API: Adjust color balance */
EMSCRIPTEN_KEEPALIVE
int adjust_color_balance(int drawable_id, int transfer_mode,
                         double cyan_red, double magenta_green, double yellow_blue,
                         int preserve_luminosity) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    GimpColorBalanceConfig *config = g_object_new(GIMP_TYPE_COLOR_BALANCE_CONFIG, NULL);
    
    config->range = (GimpTransferMode)transfer_mode;
    config->cyan_red[transfer_mode] = cyan_red;
    config->magenta_green[transfer_mode] = magenta_green;
    config->yellow_blue[transfer_mode] = yellow_blue;
    config->preserve_luminosity = preserve_luminosity;
    
    gimp_drawable_apply_operation(drawable, NULL, "Color Balance",
                                   GEGL_OPERATION(config));
    
    g_object_unref(config);
    return 0;
}

/* API: Adjust hue/saturation */
EMSCRIPTEN_KEEPALIVE
int adjust_hue_saturation(int drawable_id, int hue_channel,
                          double hue, double saturation, double lightness,
                          double overlap) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    GimpHueSaturationConfig *config = g_object_new(GIMP_TYPE_HUE_SATURATION_CONFIG, NULL);
    
    config->range = (GimpHueRange)hue_channel;
    config->hue[hue_channel] = hue;
    config->saturation[hue_channel] = saturation;
    config->lightness[hue_channel] = lightness;
    config->overlap = overlap;
    
    gimp_drawable_apply_operation(drawable, NULL, "Hue-Saturation",
                                   GEGL_OPERATION(config));
    
    g_object_unref(config);
    return 0;
}

/* API: Adjust levels */
EMSCRIPTEN_KEEPALIVE
int adjust_levels(int drawable_id, int channel,
                  double low_input, double high_input, double gamma,
                  double low_output, double high_output) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    GimpLevelsConfig *config = g_object_new(GIMP_TYPE_LEVELS_CONFIG, NULL);
    
    config->channel = (GimpHistogramChannel)channel;
    config->low_input[channel] = low_input;
    config->high_input[channel] = high_input;
    config->gamma[channel] = gamma;
    config->low_output[channel] = low_output;
    config->high_output[channel] = high_output;
    
    gimp_drawable_apply_operation(drawable, NULL, "Levels",
                                   GEGL_OPERATION(config));
    
    g_object_unref(config);
    return 0;
}

/* API: Apply curves adjustment */
EMSCRIPTEN_KEEPALIVE
int apply_curves(int drawable_id, int channel, const char *curve_points_json) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    GimpCurvesConfig *config = g_object_new(GIMP_TYPE_CURVES_CONFIG, NULL);
    
    config->channel = (GimpHistogramChannel)channel;
    
    // Parse curve points from JSON and apply
    // This would require JSON parsing implementation
    
    gimp_drawable_apply_operation(drawable, NULL, "Curves",
                                   GEGL_OPERATION(config));
    
    g_object_unref(config);
    return 0;
}

/* API: Desaturate (convert to grayscale) */
EMSCRIPTEN_KEEPALIVE
int desaturate(int drawable_id, int desaturate_mode) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    GimpDesaturateConfig *config = g_object_new(GIMP_TYPE_DESATURATE_CONFIG, NULL);
    
    config->mode = (GimpDesaturateMode)desaturate_mode;
    
    gimp_drawable_apply_operation(drawable, NULL, "Desaturate",
                                   GEGL_OPERATION(config));
    
    g_object_unref(config);
    return 0;
}

/* API: Invert colors */
EMSCRIPTEN_KEEPALIVE
int invert_colors(int drawable_id, int linear) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    gimp_drawable_invert(drawable, linear);
    
    return 0;
}

/* API: Auto levels */
EMSCRIPTEN_KEEPALIVE
int auto_levels(int drawable_id) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    gimp_drawable_levels_stretch(drawable, NULL);
    
    return 0;
}

/* API: Brightness/Contrast */
EMSCRIPTEN_KEEPALIVE
int adjust_brightness_contrast(int drawable_id, double brightness, double contrast) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    GimpBrightnessContrastConfig *config = g_object_new(GIMP_TYPE_BRIGHTNESS_CONTRAST_CONFIG, NULL);
    
    config->brightness = brightness;
    config->contrast = contrast;
    
    gimp_drawable_apply_operation(drawable, NULL, "Brightness-Contrast",
                                   GEGL_OPERATION(config));
    
    g_object_unref(config);
    return 0;
}

/* API: Colorize */
EMSCRIPTEN_KEEPALIVE
int colorize(int drawable_id, double hue, double saturation, double lightness) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    gimp_drawable_colorize_hsl(drawable, NULL, hue, saturation, lightness);
    
    return 0;
}

/* API: Posterize */
EMSCRIPTEN_KEEPALIVE
int posterize(int drawable_id, int levels) {
    GimpDrawable *drawable = GIMP_DRAWABLE(gimp_item_get_by_id(NULL, drawable_id));
    if (!drawable) return -1;
    
    gimp_drawable_posterize(drawable, NULL, levels);
    
    return 0;
}
