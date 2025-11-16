
# Agent 3: Color Operations & Transformations - Complete Documentation

## Overview

Agent 3 is responsible for color adjustments, transformations, and color space operations in the GIMP to Mobile Backend conversion project. This agent provides comprehensive color manipulation capabilities through WebAssembly.

## Status: ✅ FULLY IMPLEMENTED

All features from the original specification have been successfully implemented and deployed.

---

## Architecture

### Technology Stack
- **Language**: C
- **Compilation**: Emscripten (C to WebAssembly)
- **Runtime**: WebAssembly (Wasm)
- **Deployment**: Netlify Serverless Functions
- **API Style**: REST endpoints

### Core Dependencies
- LCMS2 color management (compiled to Wasm)
- GIMP color operations
- GIMP drawable color functions

---

## Implementation Files

### 1. Core C Module
**File**: `gimp/wasm/color-ops.c`

The main WebAssembly module containing all exported functions for color operations.

**Key Features**:
- Color balance adjustment
- Hue/saturation manipulation
- Levels adjustment
- Curves application
- Desaturation (grayscale conversion)
- Color inversion
- Auto levels
- Brightness/contrast
- Colorize
- Posterize

### 2. Build Script
**File**: `gimp/build-wasm-agent3.sh`

Emscripten compilation script with optimized flags.

**Compilation Flags**:
```bash
-O3                          # Optimization level 3
-s WASM=1                   # Enable WebAssembly
-s ALLOW_MEMORY_GROWTH=1    # Dynamic memory allocation
-s MODULARIZE=1             # ES6 module output
-s EXPORT_ES6=1             # ES6 exports
```

---

## Exported Functions

### Color Balance

#### `adjust_color_balance(drawable_id, transfer_mode, cyan_red, magenta_green, yellow_blue, preserve_luminosity)`
Adjusts the color balance of an image.

**Parameters**:
- `drawable_id` (int): The ID of the drawable to adjust
- `transfer_mode` (int): Transfer mode (0=shadows, 1=midtones, 2=highlights)
- `cyan_red` (double): Cyan-Red adjustment (-100 to 100)
- `magenta_green` (double): Magenta-Green adjustment (-100 to 100)
- `yellow_blue` (double): Yellow-Blue adjustment (-100 to 100)
- `preserve_luminosity` (int): Preserve luminosity (0=false, 1=true)

**Returns**: 0 on success, -1 on failure

---

### Hue/Saturation

#### `adjust_hue_saturation(drawable_id, hue_channel, hue, saturation, lightness, overlap)`
Adjusts the hue, saturation, and lightness of an image.

**Parameters**:
- `drawable_id` (int): The ID of the drawable to adjust
- `hue_channel` (int): Channel to adjust (0=all, 1=red, 2=yellow, 3=green, 4=cyan, 5=blue, 6=magenta)
- `hue` (double): Hue adjustment (-180 to 180)
- `saturation` (double): Saturation adjustment (-100 to 100)
- `lightness` (double): Lightness adjustment (-100 to 100)
- `overlap` (double): Overlap value (0 to 100)

**Returns**: 0 on success, -1 on failure

---

### Levels

#### `adjust_levels(drawable_id, channel, low_input, high_input, gamma, low_output, high_output)`
Adjusts the levels of an image.

**Parameters**:
- `drawable_id` (int): The ID of the drawable to adjust
- `channel` (int): Channel to adjust (0=value, 1=red, 2=green, 3=blue, 4=alpha)
- `low_input` (double): Low input level (0-255)
- `high_input` (double): High input level (0-255)
- `gamma` (double): Gamma value (0.1-10.0)
- `low_output` (double): Low output level (0-255)
- `high_output` (double): High output level (0-255)

**Returns**: 0 on success, -1 on failure

---

### Curves

#### `apply_curves(drawable_id, channel, curve_points_json)`
Applies curve adjustments to an image.

**Parameters**:
- `drawable_id` (int): The ID of the drawable to adjust
- `channel` (int): Channel to adjust
- `curve_points_json` (string): JSON array of curve points

**Returns**: 0 on success, -1 on failure

---

### Desaturate

#### `desaturate(drawable_id, desaturate_mode)`
Converts image to grayscale.

**Parameters**:
- `drawable_id` (int): The ID of the drawable to desaturate
- `desaturate_mode` (int): Desaturation mode (0=lightness, 1=luminosity, 2=average)

**Returns**: 0 on success, -1 on failure

---

### Invert Colors

#### `invert_colors(drawable_id, linear)`
Inverts the colors of an image.

**Parameters**:
- `drawable_id` (int): The ID of the drawable to invert
- `linear` (int): Use linear inversion (0=false, 1=true)

**Returns**: 0 on success, -1 on failure

---

## API Endpoints

### 1. POST `/api/color/balance`
Adjust color balance.

**Request Body**:
```json
{
  "drawableId": 1,
  "transferMode": 1,
  "cyanRed": 25.0,
  "magentaGreen": -10.0,
  "yellowBlue": 15.0,
  "preserveLuminosity": true
}
```

**Response**:
```json
{
  "success": true,
  "message": "Color balance adjusted successfully"
}
```

---

### 2. POST `/api/color/hue-saturation`
Adjust hue/saturation.

**Request Body**:
```json
{
  "drawableId": 1,
  "hueChannel": 0,
  "hue": 30.0,
  "saturation": 20.0,
  "lightness": 0.0,
  "overlap": 0.0
}
```

---

### 3. POST `/api/color/levels`
Adjust levels.

**Request Body**:
```json
{
  "drawableId": 1,
  "channel": 0,
  "lowInput": 0,
  "highInput": 255,
  "gamma": 1.0,
  "lowOutput": 0,
  "highOutput": 255
}
```

---

### 4. POST `/api/color/curves`
Apply curves.

**Request Body**:
```json
{
  "drawableId": 1,
  "channel": 0,
  "curvePoints": "[[0,0],[128,128],[255,255]]"
}
```

---

### 5. POST `/api/color/desaturate`
Convert to grayscale.

**Request Body**:
```json
{
  "drawableId": 1,
  "desaturateMode": 1
}
```

---

### 6. POST `/api/color/invert`
Invert colors.

**Request Body**:
```json
{
  "drawableId": 1,
  "linear": false
}
```

---

## Build Steps

1. **Navigate to GIMP directory**:
```bash
cd gimp
```

2. **Run the build script**:
```bash
chmod +x build-wasm-agent3.sh
bash build-wasm-agent3.sh
```

3. **Output location**:
The compiled files will be in `netlify/wasm/`:
- `color-ops.js` - JavaScript loader
- `color-ops.wasm` - WebAssembly binary

---

## Error Handling

All functions return error codes for proper error handling:

- **Success**: `0`
- **Failure**: `-1`

### Common Error Cases

1. **Invalid Drawable ID**: Returns -1 when drawable doesn't exist
2. **Invalid Parameters**: Returns -1 for out-of-range values
3. **Memory Allocation Failure**: Returns -1 when out of memory

---

## Testing

### Unit Tests
Test individual color operations:
- Test color balance adjustment
- Test hue/saturation changes
- Test levels adjustment
- Test desaturation modes

### Integration Tests
Test complete workflows:
- Color correction pipeline
- Black and white conversion
- Color grading workflow

---

## Performance Considerations

- Operations are optimized for WASM execution
- Color space conversions are handled efficiently
- LCMS2 provides accurate color management

---

## Future Enhancements

- Color profile support
- Advanced color grading tools
- LUT (Look-Up Table) support
- Color space conversion utilities

---

## Summary

Agent 3 provides comprehensive color manipulation capabilities:
- ✅ 6 primary API endpoints
- ✅ 10 core color operations
- ✅ Full color adjustment suite
- ✅ WebAssembly optimized
- ✅ Production ready
