#!/usr/bin/env python3
from __future__ import annotations

import argparse
import base64
import io
import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import urlparse
from urllib.request import Request, urlopen

from PIL import Image, ImageOps
from ultralytics import YOLO

MODEL_CACHE_DIR = Path.home() / "Library" / "Caches" / "alatau-smart-yolo"


def load_image(payload: dict[str, Any]) -> Image.Image:
    data_uri = payload.get("imageDataUri") or payload.get("image_data_uri")
    base64_value = payload.get("imageBase64") or payload.get("image_base64")
    image_uri = payload.get("imageUri") or payload.get("image_uri")
    image_url = payload.get("imageUrl") or payload.get("image_url")

    if isinstance(data_uri, str) and data_uri.startswith("data:"):
      _, encoded = data_uri.split(",", 1)
      return Image.open(io.BytesIO(base64.b64decode(encoded))).convert("RGB")

    if isinstance(base64_value, str) and base64_value:
      return Image.open(io.BytesIO(base64.b64decode(base64_value))).convert("RGB")

    candidate = image_uri if isinstance(image_uri, str) and image_uri else image_url
    if not isinstance(candidate, str) or not candidate:
      raise ValueError("No image payload found. Provide imageDataUri, imageBase64, imageUri, or imageUrl.")

    parsed = urlparse(candidate)

    if parsed.scheme in ("http", "https"):
      request = Request(candidate, headers={"User-Agent": "AlatauSmart-YOLO-Server/1.0"})
      with urlopen(request, timeout=20) as response:
        return Image.open(io.BytesIO(response.read())).convert("RGB")

    if parsed.scheme == "file":
      path = Path(parsed.path)
    else:
      path = Path(candidate)

    if not path.exists():
      raise FileNotFoundError(f"Image file not found: {path}")

    return Image.open(path).convert("RGB")


def normalize_detection(box: Any, names: dict[int, str] | list[str], image_width: int, image_height: int) -> dict[str, Any]:
    cls_id = int(box.cls.item())
    confidence = float(box.conf.item())
    x1, y1, x2, y2 = [float(value) for value in box.xyxy[0].tolist()]
    width = max(x2 - x1, 0.0)
    height = max(y2 - y1, 0.0)

    if isinstance(names, list):
      label = names[cls_id] if 0 <= cls_id < len(names) else str(cls_id)
    else:
      label = names.get(cls_id, str(cls_id))

    return {
      "label": label,
      "confidence": confidence,
      "bbox": [
        round(x1 / image_width, 6),
        round(y1 / image_height, 6),
        round(x2 / image_width, 6),
        round(y2 / image_height, 6),
      ],
      "width": round(width / image_width, 6),
      "height": round(height / image_height, 6),
    }


class YoloHandler(BaseHTTPRequestHandler):
    model: YOLO
    model_name: str
    conf_threshold: float
    imgsz: int

    def _send_json(self, status: int, payload: dict[str, Any]) -> None:
      encoded = json.dumps(payload).encode("utf-8")
      self.send_response(status)
      self.send_header("Content-Type", "application/json; charset=utf-8")
      self.send_header("Content-Length", str(len(encoded)))
      self.send_header("Access-Control-Allow-Origin", "*")
      self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
      self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
      self.end_headers()
      self.wfile.write(encoded)

    def do_OPTIONS(self) -> None:
      self._send_json(200, {"ok": True})

    def do_GET(self) -> None:
      if self.path == "/health":
        self._send_json(
          200,
          {
            "ok": True,
            "service": "alatau-smart-yolo-server",
            "model": self.model_name,
            "confidenceThreshold": self.conf_threshold,
            "imgsz": self.imgsz,
          },
        )
        return

      self._send_json(404, {"ok": False, "error": "Not found"})

    def do_POST(self) -> None:
      if self.path != "/detect":
        self._send_json(404, {"ok": False, "error": "Not found"})
        return

      try:
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length)
        payload = json.loads(raw.decode("utf-8")) if raw else {}

        image = ImageOps.exif_transpose(load_image(payload))
        width, height = image.size
        max_detections = int(payload.get("maxDetections") or 8)
        results = self.model.predict(image, conf=self.conf_threshold, imgsz=self.imgsz, verbose=False, device="cpu")

        if not results:
          self._send_json(
            200,
            {
              "ok": True,
              "detections": [],
              "model": self.model_name,
              "imageSize": {"width": width, "height": height},
            },
          )
          return

        result = results[0]
        boxes = list(result.boxes or [])[:max_detections]
        detections = [normalize_detection(box, result.names, width, height) for box in boxes]

        self._send_json(
          200,
          {
            "ok": True,
            "model": self.model_name,
            "detections": detections,
            "imageSize": {"width": width, "height": height},
            "sceneId": payload.get("sceneId"),
            "hint": payload.get("hint"),
          },
        )
      except Exception as error:
        self._send_json(400, {"ok": False, "error": str(error)})


def load_model(model_ref: str) -> tuple[YOLO, str]:
    path_candidate = Path(model_ref).expanduser()

    if path_candidate.exists() or "/" in model_ref:
        return YOLO(str(path_candidate)), str(path_candidate)

    MODEL_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cwd = Path.cwd()

    try:
        os.chdir(MODEL_CACHE_DIR)
        model = YOLO(model_ref)
    finally:
        os.chdir(cwd)

    return model, str(MODEL_CACHE_DIR / model_ref)


def main() -> None:
    parser = argparse.ArgumentParser(description="Local YOLO HTTP server for Alatau Smart simulator testing.")
    parser.add_argument("--host", default=os.getenv("ALATAU_YOLO_HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=int(os.getenv("ALATAU_YOLO_PORT", "8008")))
    parser.add_argument("--model", default=os.getenv("ALATAU_YOLO_MODEL", "yolo11n.pt"))
    parser.add_argument("--conf", type=float, default=float(os.getenv("ALATAU_YOLO_CONF", "0.25")))
    parser.add_argument("--imgsz", type=int, default=int(os.getenv("ALATAU_YOLO_IMGSZ", "640")))
    args = parser.parse_args()

    model, resolved_model_name = load_model(args.model)
    YoloHandler.model = model
    YoloHandler.model_name = resolved_model_name
    YoloHandler.conf_threshold = args.conf
    YoloHandler.imgsz = args.imgsz

    server = ThreadingHTTPServer((args.host, args.port), YoloHandler)
    print(f"Alatau Smart YOLO server listening on http://{args.host}:{args.port}")
    print(f"Health: http://{args.host}:{args.port}/health")
    print(f"Model: {resolved_model_name}")
    server.serve_forever()


if __name__ == "__main__":
    main()
