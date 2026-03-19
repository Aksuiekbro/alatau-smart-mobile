import { appEnv } from "../../config/env";
import type { VisionCaptureInput, VisionScanResult, VisionScene } from "../../domain/models/types";
import type { OnDeviceObjectDetectionService, VisionDetectionResult } from "../../domain/services/vision-runtime-contracts";
import { seedVisionScanResults } from "../mock/seed";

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
    return appEnv.devBuildEnabled && appEnv.onDeviceVisionRuntime !== "mock-native";
  },
  async detectScene(scene: VisionScene, fallback?: VisionScanResult) {
    const available = await this.isAvailable();

    if (!available) {
      return buildUnavailableResult(fallback);
    }

    return {
      detectedObjects: fallback?.detectedObjects ?? [],
      sourceLabel: `${runtimeLabel[appEnv.onDeviceVisionRuntime]} (${appEnv.onDeviceModelId})`,
      statusNote:
        "Native runtime is selected, but the actual model bridge still needs to be implemented in the next step. Seeded detections are shown for now.",
    };
  },
  async detectCapture(_input: VisionCaptureInput) {
    const available = await this.isAvailable();

    if (!available) {
      return {
        ...buildUnavailableResult(seedVisionScanResults["crosswalk-scene"]),
        sourceLabel: `${runtimeLabel[appEnv.onDeviceVisionRuntime]} placeholder`,
      };
    }

    return {
      detectedObjects: seedVisionScanResults["crosswalk-scene"].detectedObjects,
      sourceLabel: `${runtimeLabel[appEnv.onDeviceVisionRuntime]} (${appEnv.onDeviceModelId})`,
      statusNote:
        "Live capture is routed through the on-device detector boundary, but the native bridge is still a placeholder. Replace this adapter with the Core ML or TFLite implementation next.",
    };
  },
};
