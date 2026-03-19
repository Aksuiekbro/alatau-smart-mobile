import { Platform } from "react-native";
import { appEnv } from "../config/env";
import AlatauVisionKitModule, {
  type NativeVisionDetectionResult,
  type NativeVisionStatus,
} from "../../modules/my-module";

const resolveRuntime = (): NativeVisionStatus["runtime"] => {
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

const unavailableStatus = (modelName: string): NativeVisionStatus => ({
  isAvailable: false,
  runtime: resolveRuntime(),
  modelName,
  statusNote:
    Platform.OS === "android"
      ? "Native Android detector is unavailable in Expo Go or before the dev build is installed."
      : "Native detector is unavailable in Expo Go or before the dev build is installed.",
});

const unavailableDetections = (modelName: string): NativeVisionDetectionResult => ({
  detections: [],
  sourceLabel: `${resolveRuntime() === "tflite" ? "TensorFlow Lite" : "Core ML"} (${modelName}) unavailable`,
  statusNote:
    Platform.OS === "android"
      ? "Native Android detector is unavailable in Expo Go or before the dev build is installed."
      : "Native detector is unavailable in Expo Go or before the dev build is installed.",
});

export const getNativeVisionStatus = async (modelName: string) => {
  if ((Platform.OS !== "ios" && Platform.OS !== "android") || !AlatauVisionKitModule?.getStatusAsync) {
    return unavailableStatus(modelName);
  }

  return AlatauVisionKitModule.getStatusAsync(modelName);
};

export const detectObjectsWithNativeVision = async (uri: string, modelName: string) => {
  if ((Platform.OS !== "ios" && Platform.OS !== "android") || !AlatauVisionKitModule?.detectObjectsAsync) {
    return unavailableDetections(modelName);
  }

  return AlatauVisionKitModule.detectObjectsAsync(uri, modelName);
};
