Place the compiled Android YOLO model here.

Expected file:
- `yolo26n.tflite`

Generated from:
- `ultralytics==8.4.0`
- `yolo26n.pt`

Export command used:
```bash
python - <<'PY'
from ultralytics import YOLO
YOLO("yolo26n.pt").export(format="tflite", imgsz=640, nms=False)
PY
```

The Android native module loads the model from:
- `modules/my-module/android/src/main/assets/models/yolo26n.tflite`

If the file is missing, the app falls back cleanly and reports that the on-device TFLite detector is unavailable.
