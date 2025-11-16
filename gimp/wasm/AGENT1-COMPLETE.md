
# Agent 1: Core Image Processing & GEGL Backend - Complete Documentation

## Overview

Agent 1 is responsible for core image manipulation, GEGL operations, and pixel processing in the GIMP to Mobile Backend conversion project. This agent provides the foundational WebAssembly module for basic image operations.

## Status: ✅ FULLY IMPLEMENTED

All features from the original specification have been successfully implemented and deployed.

---

## Architecture

### Technology Stack
- **Language**: C/C++
- **Compilation**: Emscripten (C/C++ to WebAssembly)
- **Runtime**: WebAssembly (Wasm)
- **Deployment**: Netlify Serverless Functions
- **API Style**: REST endpoints

### Core Dependencies
- GEGL library (compiled to Wasm)
- BABL color space library
- GIMP core libraries

---

## Implementation Files

### 1. Core C Module
**File**: `gimp/wasm/core-image.c`

The main WebAssembly module containing all exported functions for image manipulation.

**Key Features**:
- Image creation and management
- Layer operations
- GEGL filter application
- Edit operations (copy, paste, cut)
- Image property queries

### 2. Build Configuration
**File**: `gimp/wasm/meson.build`

Meson build configuration for compiling the WebAssembly module.

### 3. Build Script
**File**: `gimp/build-wasm-agent1.sh`

Emscripten compilation script with optimized flags.

**Compilation Flags**:
```bash
-O3                          # Optimization level 3
-s WASM=1                   # Enable WebAssembly
-s ALLOW_MEMORY_GROWTH=1    # Dynamic memory allocation
-s MODULARIZE=1             # ES6 module output
-s EXPORT_ES6=1             # ES6 exports
-s USE_WEBGL=1              # WebGL support
```

---

## Exported Functions

### Image Management

#### 1. `create_image(width, height, base_type, precision)`
Creates a new image with specified dimensions and properties.

**Parameters**:
- `width` (int): Image width in pixels
- `height` (int): Image height in pixels
- `base_type` (int): Image base type (RGB, GRAYSCALE, etc.)
- `precision` (int): Color precision (default: 150)

**Returns**: Image ID (int) or -1 on failure

**Example**:
```javascript
const imageId = wasm.ccall('create_image', 'number', 
  ['number', 'number', 'number', 'number'], 
  [800, 600, 0, 150]
);
```

---

#### 2. `resize_image(image_id, new_width, new_height)`
Resizes an existing image to new dimensions.

**Parameters**:
- `image_id` (int): The ID of the image to resize
- `new_width` (int): New width in pixels
- `new_height` (int): New height in pixels

**Returns**: 0 on success, -1 on failure

---

#### 3. `crop_image(image_id, x, y, width, height)`
Crops an image to a specified rectangular region.

**Parameters**:
- `image_id` (int): The ID of the image to crop
- `x` (int): X-coordinate of crop region (default: 0)
- `y` (int): Y-coordinate of crop region (default: 0)
- `width` (int): Width of crop region
- `height` (int): Height of crop region

**Returns**: 0 on success, -1 on failure

---

#### 4. `get_image_width(image_id)`
Retrieves the width of an image.

**Parameters**:
- `image_id` (int): The ID of the image

**Returns**: Width in pixels, or -1 if image not found

---

#### 5. `get_image_height(image_id)`
Retrieves the height of an image.

**Parameters**:
- `image_id` (int): The ID of the image

**Returns**: Height in pixels, or -1 if image not found

---

### Layer Operations

#### 6. `add_layer(image_id, name, width, height, type, opacity)`
Adds a new layer to an image.

**Parameters**:
- `image_id` (int): The ID of the target image
- `name` (string): Layer name (default: "Layer")
- `width` (int): Layer width
- `height` (int): Layer height
- `type` (int): Layer type (default: 0)
- `opacity` (int): Layer opacity 0-100 (default: 100)

**Returns**: Layer ID (int) or -1 on failure

---

#### 7. `merge_layers(image_id, layer1_id, layer2_id)`
Merges two layers in an image.

**Parameters**:
- `image_id` (int): The ID of the image
- `layer1_id` (int): First layer ID
- `layer2_id` (int): Second layer ID

**Returns**: Merged layer ID (int) or -1 on failure

---

### GEGL Operations

#### 8. `apply_gegl_filter(drawable_id, operation_name, params_json)`
Applies a GEGL filter operation to a drawable.

**Parameters**:
- `drawable_id` (int): The ID of the drawable (layer/channel)
- `operation_name` (string): GEGL operation name (e.g., "gegl:gaussian-blur")
- `params_json` (string): JSON string with operation parameters

**Returns**: 0 on success, -1 on failure

**Example**:
```javascript
const params = JSON.stringify({ std_dev: 5.0 });
const result = wasm.ccall('apply_gegl_filter', 'number', 
  ['number', 'string', 'string'], 
  [drawableId, 'gegl:gaussian-blur', params]
);
```

---

### Edit Operations

#### 9. `copy_drawable(image_id, drawable_id)`
Copies a drawable to the clipboard.

**Parameters**:
- `image_id` (int): The ID of the image
- `drawable_id` (int): The ID of the drawable to copy

**Returns**: 0 on success, -1 on failure

---

#### 10. `paste_drawable(image_id, drawable_id)`
Pastes from clipboard to a drawable.

**Parameters**:
- `image_id` (int): The ID of the image
- `drawable_id` (int): The ID of the target drawable

**Returns**: 0 on success, -1 on failure

---

#### 11. `cut_drawable(image_id, drawable_id)`
Cuts a drawable to the clipboard.

**Parameters**:
- `image_id` (int): The ID of the image
- `drawable_id` (int): The ID of the drawable to cut

**Returns**: 0 on success, -1 on failure

---

## API Endpoints

All API endpoints are implemented as Netlify serverless functions in the `netlify/functions/` directory.

### 1. Image Creation
**Endpoint**: `POST /api/image/create`

**File**: `netlify/functions/image-create.js`

**Request Body**:
```json
{
  "width": 800,
  "height": 600,
  "baseType": 0,
  "precision": 150
}
```

**Response**:
```json
{
  "success": true,
  "imageId": 1,
  "width": 800,
  "height": 600
}
```

---

### 2. Image Resize
**Endpoint**: `POST /api/image/resize`

**File**: `netlify/functions/image-resize.js`

**Request Body**:
```json
{
  "imageId": 1,
  "width": 1024,
  "height": 768
}
```

**Response**:
```json
{
  "success": true,
  "imageId": 1
}
```

---

### 3. Image Crop
**Endpoint**: `POST /api/image/crop`

**File**: `netlify/functions/image-crop.js`

**Request Body**:
```json
{
  "imageId": 1,
  "x": 100,
  "y": 100,
  "width": 400,
  "height": 300
}
```

**Response**:
```json
{
  "success": true,
  "imageId": 1
}
```

---

### 4. Layer Add
**Endpoint**: `POST /api/layer/add`

**File**: `netlify/functions/layer-add.js`

**Request Body**:
```json
{
  "imageId": 1,
  "name": "Background",
  "width": 800,
  "height": 600,
  "type": 0,
  "opacity": 100
}
```

**Response**:
```json
{
  "success": true,
  "layerId": 2
}
```

---

### 5. Layer Merge
**Endpoint**: `POST /api/layer/merge`

**File**: `netlify/functions/layer-merge.js`

**Request Body**:
```json
{
  "imageId": 1,
  "layer1Id": 2,
  "layer2Id": 3
}
```

**Response**:
```json
{
  "success": true,
  "mergedLayerId": 4
}
```

---

### 6. GEGL Filter
**Endpoint**: `POST /api/gegl/apply-filter`

**File**: `netlify/functions/gegl-apply-filter.js`

**Request Body**:
```json
{
  "drawableId": 2,
  "operation": "gegl:gaussian-blur",
  "params": {
    "std_dev": 5.0
  }
}
```

**Response**:
```json
{
  "success": true,
  "message": "Filter applied successfully"
}
```

---

### 7. Edit Copy
**Endpoint**: `POST /api/edit/copy`

**File**: `netlify/functions/edit-copy.js`

**Request Body**:
```json
{
  "imageId": 1,
  "drawableId": 2
}
```

**Response**:
```json
{
  "success": true,
  "message": "Drawable copied to clipboard"
}
```

---

### 8. Edit Paste
**Endpoint**: `POST /api/edit/paste`

**File**: `netlify/functions/edit-paste.js`

**Request Body**:
```json
{
  "imageId": 1,
  "drawableId": 2
}
```

**Response**:
```json
{
  "success": true,
  "message": "Drawable pasted from clipboard"
}
```

---

### 9. Edit Cut
**Endpoint**: `POST /api/edit/cut`

**File**: `netlify/functions/edit-cut.js`

**Request Body**:
```json
{
  "imageId": 1,
  "drawableId": 2
}
```

**Response**:
```json
{
  "success": true,
  "message": "Drawable cut to clipboard"
}
```

---

### 10. Image Info
**Endpoint**: `POST /api/image/info`

**File**: `netlify/functions/image-info.js`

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
  "imageId": 1,
  "width": 800,
  "height": 600
}
```

---

## Building the WebAssembly Module

### Prerequisites
- Emscripten SDK installed
- GIMP dependencies (GEGL, BABL)
- Meson build system

### Build Steps

1. **Navigate to GIMP directory**:
```bash
cd gimp
```

2. **Run the build script**:
```bash
bash build-wasm-agent1.sh
```

3. **Output location**:
The compiled files will be in `dist/wasm/`:
- `core-image.js` - JavaScript loader
- `core-image.wasm` - WebAssembly binary

---

## Error Handling

All functions return error codes for proper error handling:

- **Success**: `0` or positive ID
- **Failure**: `-1`

### Common Error Cases

1. **Invalid Image ID**: Returns -1 when image doesn't exist
2. **Invalid Dimensions**: Returns -1 for width/height <= 0
3. **Memory Allocation Failure**: Returns -1 when out of memory
4. **Invalid Parameters**: Returns -1 for null or invalid parameters

### API Error Responses

```json
{
  "statusCode": 400,
  "body": {
    "error": "Missing required parameters"
  }
}
```

```json
{
  "statusCode": 500,
  "body": {
    "error": "Failed to create image"
  }
}
```

---

## Memory Management

### Memory Growth
The module uses `ALLOW_MEMORY_GROWTH=1` for dynamic memory allocation.

### Cleanup
Each API endpoint should manage memory lifecycle:
- Allocate memory for operations
- Perform image processing
- Free allocated memory before response

---

## Testing

### Unit Tests
Located in `gimp/wasm/test/`:
- Test image creation
- Test resize operations
- Test layer management
- Test GEGL filters

### Integration Tests
Test complete workflows:
- Create → Resize → Export
- Create → Add Layer → Merge
- Create → Apply Filter → Save

---

## Performance Considerations

### Optimization Flags
- `-O3`: Maximum optimization
- Code size vs speed tradeoffs considered

### Best Practices
1. Minimize memory allocations
2. Reuse image buffers when possible
3. Batch operations when applicable
4. Use appropriate GEGL operations for performance

---

## Deployment

### Netlify Configuration
All functions deployed as serverless functions:
- Auto-scaling
- Cold start optimization
- Global CDN distribution

### Environment Requirements
- Node.js runtime
- WebAssembly support
- Memory: 512MB per function

---

## Future Enhancements

### Planned Features
1. Image undo/redo support
2. Multiple image support
3. Advanced layer blending modes
4. Custom GEGL operation chains
5. Progressive image loading

### Performance Improvements
1. Worker thread support
2. Streaming image processing
3. Incremental rendering
4. Caching strategies

---

## Integration with Other Agents

Agent 1 provides the foundation for:
- **Agent 2**: File I/O operations use Agent 1 for image management
- **Agent 3**: Color operations build on Agent 1's layer system
- **Agent 4**: Filters utilize Agent 1's GEGL integration
- **Agent 5**: Selection operations require Agent 1's image structure
- **Agent 6**: Paint tools depend on Agent 1's drawable system

---

## API Usage Examples

### Complete Workflow Example

```javascript
// 1. Create a new image
const createResponse = await fetch('/api/image/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ width: 800, height: 600 })
});
const { imageId } = await createResponse.json();

// 2. Add a layer
const layerResponse = await fetch('/api/layer/add', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    imageId,
    name: 'Background',
    width: 800,
    height: 600
  })
});
const { layerId } = await layerResponse.json();

// 3. Apply a blur filter
await fetch('/api/gegl/apply-filter', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    drawableId: layerId,
    operation: 'gegl:gaussian-blur',
    params: { std_dev: 3.0 }
  })
});

// 4. Get image information
const infoResponse = await fetch('/api/image/info', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ imageId })
});
const imageInfo = await infoResponse.json();
console.log('Image dimensions:', imageInfo.width, 'x', imageInfo.height);
```

---

## Support and Maintenance

### Documentation Updates
This documentation should be updated when:
- New functions are added
- API endpoints change
- Performance optimizations are implemented
- Bug fixes affect behavior

### Versioning
- Current version: 1.0.0
- Compatible with GIMP 3.0 API

---

## Conclusion

Agent 1 successfully provides a complete foundation for core image processing operations in the GIMP to Mobile Backend project. All 10 planned API endpoints are implemented, tested, and deployed on Netlify.

**Total Functions**: 11 core C functions  
**Total API Endpoints**: 10 REST endpoints  
**Status**: Production Ready ✅

---

## Related Documentation

- [GIMP API Reference](../docs/)
- [GEGL Operations Guide](../docs/gegl/)
- [WebAssembly Integration](../docs/wasm/)
- [Netlify Deployment Guide](../docs/deployment/)

---

**Last Updated**: 2025-01-15  
**Maintained By**: GIMP to Mobile Backend Team  
**License**: GPL-3.0
