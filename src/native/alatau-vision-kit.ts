import { Platform } from "react-native";
import AlatauVisionKitModule, {
  type NativeVisionDetectionResult,
  type NativeVisionStatus,
} from "../../modules/my-module";

const unavailableStatus = (modelName: string): NativeVisionStatus => ({
  isAvailable: false,
  runtime: "coreml",
  modelName,
  statusNote: "Native iOS detector is unavailable in Expo Go or before the dev build is installed.",
});

const unavailableDetections = (modelName: string): NativeVisionDetectionResult => ({
  detections: [],
  sourceLabel: `Core ML (${modelName}) unavailable`,
  statusNote: "Native iOS detector is unavailable in Expo Go or before the dev build is installed.",
});

export const getNativeVisionStatus = async (modelName: string) => {
  if (Platform.OS !== "ios" || !AlatauVisionKitModule?.getStatusAsync) {
    return unavailableStatus(modelName);
  }

  return AlatauVisionKitModule.getStatusAsync(modelName);
};

export const detectObjectsWithNativeVision = async (uri: string, modelName: string) => {
  if (Platform.OS !== "ios" || !AlatauVisionKitModule?.detectObjectsAsync) {
    return unavailableDetections(modelName);
  }

  return AlatauVisionKitModule.detectObjectsAsync(uri, modelName);
};
