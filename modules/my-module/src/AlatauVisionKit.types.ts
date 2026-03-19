import type { StyleProp, ViewStyle } from "react-native";

export type NativeVisionDetection = {
  label: string;
  confidence: number;
  bbox?: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  };
};

export type NativeVisionStatus = {
  isAvailable: boolean;
  runtime: "coreml" | "tflite" | "onnx" | "mock-native";
  modelName: string;
  statusNote?: string;
};

export type NativeVisionDetectionResult = {
  detections: NativeVisionDetection[];
  sourceLabel: string;
  statusNote?: string;
};

export type AlatauVisionKitModuleEvents = Record<string, never>;

export type AlatauVisionKitViewProps = {
  url?: string;
  onLoad?: (event: { nativeEvent: { url: string } }) => void;
  style?: StyleProp<ViewStyle>;
};
