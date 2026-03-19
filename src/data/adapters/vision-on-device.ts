import { appEnv } from "../../config/env";
import type { VisionCaptureInput, VisionScanResult, VisionScene } from "../../domain/models/types";
import type { OnDeviceObjectDetectionService, VisionDetectionResult } from "../../domain/services/vision-runtime-contracts";
import { seedVisionScanResults } from "../mock/seed";
import { normalizeVisionDetections } from "./vision-remote";
import { detectObjectsWithNativeVision, getNativeVisionStatus } from "../../native/alatau-vision-kit";
import { Platform } from "react-native";

const runtimeLabel = {
  "mock-native": "mock native runtime",
  coreml: "Core ML runtime",
  tflite: "TensorFlow Lite runtime",
  onnx: "ONNX Runtime",
} as const;

const resolveRuntime = (): keyof typeof runtimeLabel => {
  if (appEnv.onDeviceVisionRuntime !== "mock-native") {
    return appEnv.onDeviceVisionRuntime;
  }

  if (Platform.OS === "android") {
    return "tflite";
  }

  if (Platform.OS === "ios") {
    return "coreml";
  }

  return "mock-native";
};

const buildUnavailableResult = (fallback?: VisionScanResult): VisionDetectionResult => ({
  detectedObjects: fallback?.detectedObjects ?? [],
  sourceLabel: `${runtimeLabel[resolveRuntime()]} placeholder`,
  statusNote:
    "On-device YOLO needs a custom Expo dev build plus a native model runtime. The app structure is ready, but the native detector is unavailable or the model asset is missing.",
});

export const onDeviceObjectDetector: OnDeviceObjectDetectionService = {
  runtime: resolveRuntime(),
  async isAvailable() {
    const runtime = resolveRuntime();

    if (!appEnv.devBuildEnabled) {
      return false;
    }

    if (runtime === "coreml" && Platform.OS !== "ios") {
      return false;
    }

    if (runtime === "tflite" && Platform.OS !== "android") {
      return false;
    }

    if (runtime === "onnx") {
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
        sourceLabel: `${runtimeLabel[resolveRuntime()]} (${appEnv.onDeviceModelId})`,
        statusNote:
          Platform.OS === "android"
            ? "The Android TFLite bridge is ready, but seeded demo scenes currently use remote image URLs. Live camera capture is the supported first path for on-device detection."
            : "The iOS Core ML bridge is ready, but seeded demo scenes currently use remote image URLs. Live camera capture is the supported first path for on-device detection.",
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
        sourceLabel: `${runtimeLabel[resolveRuntime()]} placeholder`,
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
