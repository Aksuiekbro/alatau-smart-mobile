import type { DetectedObject, VisionCaptureInput, VisionScanResult, VisionScene } from "../models/types";

export interface VisionDetectionResult {
  detectedObjects: DetectedObject[];
  sourceLabel: string;
  statusNote?: string;
}

export interface OnDeviceObjectDetectionService {
  runtime: "mock-native" | "coreml" | "tflite" | "onnx";
  isAvailable(): Promise<boolean>;
  detectScene(scene: VisionScene, fallback?: VisionScanResult): Promise<VisionDetectionResult>;
  detectCapture(input: VisionCaptureInput): Promise<VisionDetectionResult>;
}
