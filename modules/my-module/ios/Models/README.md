Place the compiled Core ML model bundle here for the iOS detector.

Expected filename:
- `yolo26n.mlmodelc`

Notes:
- The JS configuration defaults to `EXPO_PUBLIC_VISION_ON_DEVICE_MODEL=yolo26n`
- The native module looks up `<modelName>.mlmodelc` recursively in the app bundle
- Use a compiled Core ML bundle, not a raw `.pt` checkpoint
