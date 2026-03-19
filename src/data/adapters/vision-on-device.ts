import { appEnv } from "../../config/env";
import type { VisionCaptureInput, VisionScanResult, VisionScene } from "../../domain/models/types";
import type { OnDeviceObjectDetectionService, VisionDetectionResult } from "../../domain/services/vision-runtime-contracts";
import { seedVisionScanResults } from "../mock/seed";
import { normalizeVisionDetections } from "./vision-remote";
import { detectObjectsWithNativeVision, getNativeVisionStatus } from "../../native/alatau-vision-kit";

const runtimeLabel = {
  "mock-native": "mock native runtime",
  coreml: "Core ML runtime",
  tflite: "TensorFlow Lite runtime",
  onnx: "ONNX Runtime",
} as const;

const buildUnavailableResult = (fallback?: VisionScanResult): VisionDetectionResult => ({
  detectedObjects: fallback?.detectedObjects ?? [],
  sourceLabel: `${runtimeLabel[appEnv.onDeviceVisionRuntime]} placeholder`,
  statusNote:
    "On-device YOLO needs a custom Expo dev build plus a native model runtime. The app structure is ready, but the native inference bridge is still a placeholder.",
});

export const onDeviceObjectDetector: OnDeviceObjectDetectionService = {
  runtime: appEnv.onDeviceVisionRuntime,
  async isAvailable() {
    if (!appEnv.devBuildEnabled || appEnv.onDeviceVisionRuntime !== "coreml") {
      return false;
    }

    const status = await getNativeVisionStatus(appEnv.onDeviceModelId);

    return status.isAvailable;
  },
  async detectScene(scene: VisionScene, fallback?: VisionScanResult) {
    const available = await this.isAvailable();

    if (!available) {
      return buildUnavailableResult(fallback);
    }

    if (!scene.imageUrl?.startsWith("file://")) {
      return {
        detectedObjects: fallback?.detectedObjects ?? [],
        sourceLabel: `${runtimeLabel[appEnv.onDeviceVisionRuntime]} (${appEnv.onDeviceModelId})`,
        statusNote:
          "The iOS Core ML bridge is ready, but seeded demo scenes currently use remote image URLs. Live camera capture is the supported first path for on-device detection.",
      };
    }

    const result = await detectObjectsWithNativeVision(scene.imageUrl, appEnv.onDeviceModelId);

    return {
      detectedObjects:
        normalizeVisionDetections(result.detections).length > 0
          ? normalizeVisionDetections(result.detections)
          : fallback?.detectedObjects ?? [],
      sourceLabel: result.sourceLabel,
      statusNote: result.statusNote,
    };
  },
  async detectCapture(input: VisionCaptureInput) {
    const available = await this.isAvailable();

    if (!available) {
      return {
        ...buildUnavailableResult(seedVisionScanResults["crosswalk-scene"]),
        sourceLabel: `${runtimeLabel[appEnv.onDeviceVisionRuntime]} placeholder`,
      };
    }

    const result = await detectObjectsWithNativeVision(input.uri, appEnv.onDeviceModelId);

    return {
      detectedObjects:
        normalizeVisionDetections(result.detections).length > 0
          ? normalizeVisionDetections(result.detections)
          : seedVisionScanResults["crosswalk-scene"].detectedObjects,
      sourceLabel: result.sourceLabel,
      statusNote: result.statusNote,
    };
  },
};
