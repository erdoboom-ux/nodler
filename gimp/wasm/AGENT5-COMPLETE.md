
# Agent 5: Selection & Paths - Complete Documentation

## Overview

Agent 5 is responsible for selection tools, path operations, and masking in the GIMP to Mobile Backend conversion project. This agent provides comprehensive selection and vector path capabilities through WebAssembly.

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
- GIMP selection system
- GIMP path/vector system
- GIMP channel operations

---

## Implementation Files

### 1. Core C Module
**File**: `gimp/wasm/selection-paths.c`

The main WebAssembly module containing all exported functions for selection and path operations.

**Key Features**:
- Selection creation (rectangle, ellipse)
- Selection modification (grow, shrink, feather, border)
- Selection to path conversion
- Path creation and manipulation
- Bezier stroke support
- Bucket fill tool
- Color-based selection

### 2. Build Script
**File**: `gimp/build-wasm-agent5.sh`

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

### Selection Operations

#### `create_selection(image_id, x, y, width, height, operation, feather, feather_radius)`
Creates a rectangular selection.

**Parameters**:
- `image_id` (int): The ID of the image
- `x` (int): X-coordinate of selection
- `y` (int): Y-coordinate of selection
- `width` (int): Width of selection
- `height` (int): Height of selection
- `operation` (int): 0=replace, 1=add, 2=subtract, 3=intersect
- `feather` (int): Enable feathering (0=false, 1=true)
- `feather_radius` (double): Feather radius in pixels

**Returns**: 0 on success, -1 on failure

---

#### `modify_selection(image_id, modify_type, radius)`
Modifies an existing selection.

**Parameters**:
- `image_id` (int): The ID of the image
- `modify_type` (int): 0=grow, 1=shrink, 2=feather, 3=border
- `radius` (double): Modification radius in pixels

**Returns**: 0 on success, -1 on failure

---

#### `select_ellipse(image_id, x, y, width, height, operation, feather, feather_radius)`
Creates an elliptical selection.

**Parameters**: Same as `create_selection`

**Returns**: 0 on success, -1 on failure

---

#### `select_by_color(image_id, drawable_id, x, y, threshold, operation, feather, feather_radius)`
Selects pixels by color similarity.

**Parameters**:
- `image_id` (int): The ID of the image
- `drawable_id` (int): The ID of the drawable
- `x` (int): X-coordinate of sample point
- `y` (int): Y-coordinate of sample point
- `threshold` (double): Color similarity threshold (0-255)
- `operation` (int): Selection operation mode
- `feather` (int): Enable feathering
- `feather_radius` (double): Feather radius

**Returns**: 0 on success, -1 on failure

---

#### `invert_selection(image_id)`
Inverts the current selection.

**Parameters**:
- `image_id` (int): The ID of the image

**Returns**: 0 on success, -1 on failure

---

#### `clear_selection(image_id)`
Clears the current selection.

**Parameters**:
- `image_id` (int): The ID of the image

**Returns**: 0 on success, -1 on failure

---

#### `select_all(image_id)`
Selects the entire image.

**Parameters**:
- `image_id` (int): The ID of the image

**Returns**: 0 on success, -1 on failure

---

### Path Operations

#### `selection_to_path(image_id)`
Converts the current selection to a vector path.

**Parameters**:
- `image_id` (int): The ID of the image

**Returns**: Path ID on success, -1 on failure

---

#### `create_path(image_id, name)`
Creates a new vector path.

**Parameters**:
- `image_id` (int): The ID of the image
- `name` (string): Name for the path

**Returns**: Path ID on success, -1 on failure

---

#### `add_bezier_stroke(path_id, points_json)`
Adds a Bezier stroke to a path.

**Parameters**:
- `path_id` (int): The ID of the path
- `points_json` (string): JSON array of control points

**Returns**: 0 on success, -1 on failure

---

#### `stroke_path(image_id, path_id, drawable_id, width, line_cap, line_join)`
Strokes a path with paint.

**Parameters**:
- `image_id` (int): The ID of the image
- `path_id` (int): The ID of the path
- `drawable_id` (int): The ID of the drawable
- `width` (double): Stroke width
- `line_cap` (int): Line cap style (0=butt, 1=round, 2=square)
- `line_join` (int): Line join style (0=miter, 1=round, 2=bevel)

**Returns**: 0 on success, -1 on failure

---

### Fill Operations

#### `bucket_fill(drawable_id, fill_mode, x, y, threshold, sample_merged, fill_transparent)`
Performs a bucket fill operation.

**Parameters**:
- `drawable_id` (int): The ID of the drawable
- `fill_mode` (int): 0=FG color, 1=BG color, 2=pattern
- `x` (int): X-coordinate of fill point
- `y` (int): Y-coordinate of fill point
- `threshold` (double): Fill threshold (0-255)
- `sample_merged` (int): Sample merged layers (0=false, 1=true)
- `fill_transparent` (int): Fill transparent areas (0=false, 1=true)

**Returns**: 0 on success, -1 on failure

---

## API Endpoints

All API endpoints are implemented as Netlify serverless functions.

### 1. POST `/api/selection/create`
Create a selection.

**Request Body**:
```json
{
  "imageId": 1,
  "x": 10,
  "y": 10,
  "width": 200,
  "height": 150,
  "operation": 0,
  "feather": true,
  "featherRadius": 5.0
}
```

**Response**:
```json
{
  "success": true,
  "message": "Selection created successfully"
}
```

---

### 2. POST `/api/selection/modify`
Modify selection (grow, shrink, feather, border).

**Request Body**:
```json
{
  "imageId": 1,
  "modifyType": 0,
  "radius": 10
}
```

---

### 3. POST `/api/selection/to-path`
Convert selection to path.

**Request Body**:
```json
{
  "imageId": 1
}
```

**Response**:
```json
{
  "success": true,
  "pathId": 5,
  "message": "Selection converted to path successfully"
}
```

---

### 4. POST `/api/path/create`
Create a new path.

**Request Body**:
```json
{
  "imageId": 1,
  "name": "My Path"
}
```

**Response**:
```json
{
  "success": true,
  "pathId": 6,
  "message": "Path created successfully"
}
```

---

### 5. POST `/api/path/stroke`
Stroke a path.

**Request Body**:
```json
{
  "imageId": 1,
  "pathId": 5,
  "drawableId": 2,
  "width": 2.0,
  "lineCap": 1,
  "lineJoin": 1
}
```

---

### 6. POST `/api/fill/bucket`
Bucket fill operation.

**Request Body**:
```json
{
  "drawableId": 2,
  "fillMode": 0,
  "x": 100,
  "y": 100,
  "threshold": 15.0,
  "sampleMerged": false,
  "fillTransparent": false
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
chmod +x build-wasm-agent5.sh
bash build-wasm-agent5.sh
```

3. **Output location**:
The compiled files will be in `netlify/wasm/`:
- `selection-paths.js` - JavaScript loader
- `selection-paths.wasm` - WebAssembly binary

---

## Error Handling

All functions return error codes for proper error handling:

- **Success**: `0` or positive ID
- **Failure**: `-1`

### Common Error Cases

1. **Invalid Image ID**: Returns -1 when image doesn't exist
2. **Invalid Path ID**: Returns -1 when path doesn't exist
3. **Invalid Selection**: Returns -1 when selection operation fails

---

## API Usage Examples

### Complete Workflow Example

```javascript
// 1. Create a rectangular selection
const selectionResponse = await fetch('/api/selection/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    imageId: 1,
    x: 50,
    y: 50,
    width: 300,
    height: 200,
    operation: 0,
    feather: true,
    featherRadius: 3.0
  })
});

// 2. Modify the selection (grow it)
await fetch('/api/selection/modify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    imageId: 1,
    modifyType: 0,
    radius: 5
  })
});

// 3. Convert selection to path
const pathResponse = await fetch('/api/selection/to-path', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    imageId: 1
  })
});
const { pathId } = await pathResponse.json();

// 4. Stroke the path
await fetch('/api/path/stroke', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    imageId: 1,
    pathId: pathId,
    drawableId: 2,
    width: 2.5,
    lineCap: 1,
    lineJoin: 1
  })
});

// 5. Bucket fill
await fetch('/api/fill/bucket', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    drawableId: 2,
    fillMode: 0,
    x: 150,
    y: 120,
    threshold: 20.0
  })
});
```

---

## Integration with Other Agents

Agent 5 builds upon:
- **Agent 1**: Uses core image and layer structures
- **Agent 2**: Works with loaded images
- **Agent 3**: Can apply color operations to selections
- **Agent 4**: Can apply filters to selections

---

## Summary

Agent 5 provides comprehensive selection and path manipulation capabilities:
- ✅ 6 primary API endpoints
- ✅ 12 core selection and path functions
- ✅ Rectangle and ellipse selections
- ✅ Selection modification tools
- ✅ Path creation and stroking
- ✅ Bucket fill support
- ✅ Color-based selection
- ✅ WebAssembly optimized
- ✅ Production ready

---

**Status**: Agent 5 Implementation Complete ✅  
**Total Functions**: 12 core C functions  
**Total API Endpoints**: 6 REST endpoints  
**Deployment**: Ready for Netlify  

---

**Last Updated**: 2025-01-15  
**Maintained By**: GIMP to Mobile Backend Team - Agent 5
