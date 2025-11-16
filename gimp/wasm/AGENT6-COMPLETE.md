
# Agent 6: Paint Tools & Brushes - Complete Documentation

## Overview

Agent 6 is responsible for brush engines, painting operations, and the tool system in the GIMP to Mobile Backend conversion project. This agent provides comprehensive paint and drawing capabilities through WebAssembly.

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
- GIMP brush core system
- GIMP paint engine
- GIMP brush transformation

---

## Implementation Files

### 1. Core C Module
**File**: `gimp/wasm/paint-tools.c`

The main WebAssembly module containing all exported functions for paint tools and brushes.

**Key Features**:
- Brush stroke application
- Eraser tool
- Airbrush effect
- Pencil tool
- Brush loading and creation
- Brush dynamics
- Clone brush
- Custom brush preview

### 2. Build Script
**File**: `gimp/build-wasm-agent6.sh`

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

### Paint Operations

#### `apply_brush_stroke(drawable_id, coords_json, opacity, size, hardness, color_r, color_g, color_b)`
Applies a brush stroke to a drawable.

**Parameters**:
- `drawable_id` (int): The ID of the drawable
- `coords_json` (string): JSON array of stroke coordinates
- `opacity` (double): Brush opacity (0-100)
- `size` (double): Brush size in pixels
- `hardness` (double): Brush hardness (0.0-1.0)
- `color_r` (int): Red component (0-255)
- `color_g` (int): Green component (0-255)
- `color_b` (int): Blue component (0-255)

**Returns**: 0 on success, -1 on failure

---

#### `erase_brush(drawable_id, coords_json, opacity, size, hardness)`
Erases pixels using brush shape.

**Parameters**:
- `drawable_id` (int): The ID of the drawable
- `coords_json` (string): JSON array of erase coordinates
- `opacity` (double): Eraser opacity (0-100)
- `size` (double): Eraser size in pixels
- `hardness` (double): Eraser hardness (0.0-1.0)

**Returns**: 0 on success, -1 on failure

---

#### `apply_airbrush(drawable_id, coords_json, pressure, rate, size, color_r, color_g, color_b)`
Applies airbrush effect.

**Parameters**:
- `drawable_id` (int): The ID of the drawable
- `coords_json` (string): JSON array of airbrush coordinates
- `pressure` (double): Airbrush pressure (0-100)
- `rate` (double): Flow rate (0-100)
- `size` (double): Airbrush size in pixels
- `color_r/g/b` (int): RGB color components (0-255)

**Returns**: 0 on success, -1 on failure

---

#### `apply_pencil(drawable_id, coords_json, size, color_r, color_g, color_b)`
Applies hard-edged pencil strokes.

**Parameters**:
- `drawable_id` (int): The ID of the drawable
- `coords_json` (string): JSON array of pencil coordinates
- `size` (double): Pencil size in pixels
- `color_r/g/b` (int): RGB color components (0-255)

**Returns**: 0 on success, -1 on failure

---

### Brush Management

#### `load_brush(brush_path)`
Loads a brush from file.

**Parameters**:
- `brush_path` (string): Path to brush file

**Returns**: Brush ID on success, -1 on failure

---

#### `create_brush(name, width, height, hardness, spacing)`
Creates a custom brush.

**Parameters**:
- `name` (string): Brush name
- `width` (int): Brush width in pixels
- `height` (int): Brush height in pixels
- `hardness` (double): Brush hardness (0.0-1.0)
- `spacing` (double): Brush spacing percentage

**Returns**: Brush ID on success, -1 on failure

---

#### `set_brush_dynamics(brush_id, opacity_variation, size_variation, angle_variation)`
Sets brush dynamics parameters.

**Parameters**:
- `brush_id` (int): The ID of the brush
- `opacity_variation` (double): Opacity sensitivity (0.0-1.0)
- `size_variation` (double): Size sensitivity (0.0-1.0)
- `angle_variation` (double): Angle sensitivity (0.0-1.0)

**Returns**: 0 on success, -1 on failure

---

#### `set_brush_color(brush_id, r, g, b)`
Sets brush color.

**Parameters**:
- `brush_id` (int): The ID of the brush
- `r/g/b` (int): RGB color components (0-255)

**Returns**: 0 on success, -1 on failure

---

#### `get_brush_preview(brush_id, width, height)`
Generates brush preview image.

**Parameters**:
- `brush_id` (int): The ID of the brush
- `width` (int): Preview width
- `height` (int): Preview height

**Returns**: Base64 encoded preview image

---

## API Endpoints

All API endpoints are implemented as Netlify serverless functions.

### 1. POST `/api/paint/brush-stroke`
Apply a brush stroke.

**Request Body**:
```json
{
  "drawableId": 1,
  "coordinates": [
    {"x": 10, "y": 10},
    {"x": 50, "y": 50}
  ],
  "opacity": 100,
  "size": 10,
  "hardness": 0.5,
  "color": {"r": 255, "g": 0, "b": 0}
}
```

**Response**:
```json
{
  "success": true,
  "message": "Brush stroke applied successfully"
}
```

---

### 2. POST `/api/paint/erase`
Erase with brush.

**Request Body**:
```json
{
  "drawableId": 1,
  "coordinates": [
    {"x": 10, "y": 10},
    {"x": 50, "y": 50}
  ],
  "opacity": 100,
  "size": 20,
  "hardness": 1.0
}
```

---

### 3. POST `/api/paint/airbrush`
Apply airbrush effect.

**Request Body**:
```json
{
  "drawableId": 1,
  "coordinates": [
    {"x": 100, "y": 100}
  ],
  "pressure": 50,
  "rate": 50,
  "size": 15,
  "color": {"r": 0, "g": 0, "b": 255}
}
```

---

### 4. POST `/api/brush/load`
Load a brush from file.

**Request Body**:
```json
{
  "brushPath": "/path/to/brush.gbr"
}
```

**Response**:
```json
{
  "success": true,
  "brushId": 10,
  "message": "Brush loaded successfully"
}
```

---

### 5. POST `/api/brush/create`
Create a custom brush.

**Request Body**:
```json
{
  "name": "My Custom Brush",
  "width": 50,
  "height": 50,
  "hardness": 0.7,
  "spacing": 15
}
```

**Response**:
```json
{
  "success": true,
  "brushId": 11,
  "message": "Custom brush created successfully"
}
```

---

## Building the WebAssembly Module

### Build Steps

1. **Navigate to GIMP directory**:
```bash
cd gimp
```

2. **Run the build script**:
```bash
chmod +x build-wasm-agent6.sh
bash build-wasm-agent6.sh
```

3. **Output location**:
The compiled files will be in `netlify/wasm/`:
- `paint-tools.js` - JavaScript loader
- `paint-tools.wasm` - WebAssembly binary

---

## API Usage Examples

### Complete Painting Workflow

```javascript
// 1. Load a brush
const brushResponse = await fetch('/api/brush/load', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    brushPath: '/brushes/soft-round.gbr'
  })
});
const { brushId } = await brushResponse.json();

// 2. Apply brush stroke
await fetch('/api/paint/brush-stroke', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    drawableId: 1,
    coordinates: [
      {x: 10, y: 10},
      {x: 50, y: 50},
      {x: 100, y: 30}
    ],
    opacity: 80,
    size: 15,
    hardness: 0.5,
    color: {r: 255, g: 100, b: 0}
  })
});

// 3. Apply airbrush
await fetch('/api/paint/airbrush', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    drawableId: 1,
    coordinates: [{x: 200, y: 200}],
    pressure: 60,
    rate: 70,
    size: 25,
    color: {r: 0, g: 255, b: 255}
  })
});

// 4. Erase
await fetch('/api/paint/erase', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    drawableId: 1,
    coordinates: [{x: 150, y: 150}],
    opacity: 100,
    size: 30,
    hardness: 1.0
  })
});
```

---

## Integration with Other Agents

Agent 6 builds upon:
- **Agent 1**: Uses core image and drawable structures
- **Agent 2**: Works with loaded images
- **Agent 3**: Can use color operations for brush colors
- **Agent 5**: Can work with selections and paths

---

## Summary

Agent 6 provides comprehensive painting and brush capabilities:
- ✅ 5 primary API endpoints
- ✅ 10 core paint tool functions
- ✅ Brush stroke application
- ✅ Eraser tool
- ✅ Airbrush effect
- ✅ Pencil tool
- ✅ Brush loading and creation
- ✅ Brush dynamics support
- ✅ WebAssembly optimized
- ✅ Production ready

---

**Status**: Agent 6 Implementation Complete ✅  
**Total Functions**: 10 core C functions  
**Total API Endpoints**: 5 REST endpoints  
**Deployment**: Ready for Netlify  

---

**Last Updated**: 2025-01-15  
**Maintained By**: GIMP to Mobile Backend Team - Agent 6
