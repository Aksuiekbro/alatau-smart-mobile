export type DataMode = "mock" | "remote";
export type MapProvider = "react-native-maps" | "google-maps" | "mapbox";
export type VisionDetectionMode = "demo" | "remote-yolo" | "on-device-yolo";
export type VisionNarrationMode = "local-template" | "alem-direct" | "backend-proxy";
export type NativeVisionRuntime = "mock-native" | "coreml" | "tflite" | "onnx";
export type VisionPipelineMode =
  | "mock-yolo-llm-tts"
  | "alem-demo-llm"
  | "yolo-alem-direct"
  | "backend-proxy";

const parseDataMode = (value?: string): DataMode => (value === "remote" ? "remote" : "mock");
const readEnv = (value?: string) => value?.trim() ?? "";
const DEFAULT_GOOGLE_MAPS_API_KEY = "AIzaSyDH8F39X0QsqSt2tmuuGWAg9OCfrkJta9k";
const DEFAULT_GOOGLE_MAPS_CENTER = {
  lat: 43.238949,
  lng: 76.889709,
} as const;
const DEFAULT_GOOGLE_MAPS_ZOOM = 14;

type WindowGoogleMapsCenter = {
  lat?: unknown;
  lng?: unknown;
};

type WindowAlatauConfig = {
  googleMapsApiKey?: unknown;
  googleMapsMapId?: unknown;
  googleMapsCenter?: WindowGoogleMapsCenter;
  googleMapsZoom?: unknown;
};

const readWindowAlatauConfig = (): WindowAlatauConfig | undefined => {
  if (typeof window === "undefined") {
    return undefined;
  }

  return window.ALATAU_CONFIG;
};

const parseCoordinate = (value: unknown, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

const parseZoom = (value: unknown, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

const windowConfig = readWindowAlatauConfig();

const parseMapProvider = (value?: string): MapProvider => {
  if (value === "google-maps" || value === "mapbox") {
    return value;
  }

  if (
    readEnv(process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY) ||
    readEnv(windowConfig?.googleMapsApiKey as string | undefined) ||
    DEFAULT_GOOGLE_MAPS_API_KEY
  ) {
    return "google-maps";
  }

  return "react-native-maps";
};

const parseVisionPipelineMode = (value?: string): VisionPipelineMode => {
  if (value === "alem-demo-llm" || value === "yolo-alem-direct" || value === "backend-proxy") {
    return value;
  }

  return "mock-yolo-llm-tts";
};

const parseVisionDetectionMode = (value?: string, pipelineMode?: VisionPipelineMode): VisionDetectionMode => {
  if (value === "remote-yolo" || value === "on-device-yolo") {
    return value;
  }

  if (pipelineMode === "yolo-alem-direct") {
    return "remote-yolo";
  }

  return "demo";
};

const parseVisionNarrationMode = (value?: string, pipelineMode?: VisionPipelineMode): VisionNarrationMode => {
  if (value === "alem-direct" || value === "backend-proxy") {
    return value;
  }

  if (pipelineMode === "alem-demo-llm" || pipelineMode === "yolo-alem-direct") {
    return "alem-direct";
  }

  if (pipelineMode === "backend-proxy") {
    return "backend-proxy";
  }

  return "local-template";
};

const parseNativeVisionRuntime = (value?: string): NativeVisionRuntime => {
  if (value === "coreml" || value === "tflite" || value === "onnx") {
    return value;
  }

  return "mock-native";
};

const pipelineMode = parseVisionPipelineMode(process.env.EXPO_PUBLIC_VISION_PIPELINE_MODE);

export const appEnv = {
  appName: "Alatau Smart",
  dataMode: parseDataMode(process.env.EXPO_PUBLIC_DATA_MODE),
  backendBaseUrl: readEnv(process.env.EXPO_PUBLIC_API_BASE_URL),
  mapProvider: parseMapProvider(process.env.EXPO_PUBLIC_MAP_PROVIDER),
  googleMapsApiKey:
    readEnv(process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY) ||
    readEnv(windowConfig?.googleMapsApiKey as string | undefined) ||
    DEFAULT_GOOGLE_MAPS_API_KEY,
  googleMapsMapId:
    readEnv(process.env.EXPO_PUBLIC_GOOGLE_MAPS_MAP_ID) || readEnv(windowConfig?.googleMapsMapId as string | undefined),
  googleMapsCenter: {
    lat: parseCoordinate(windowConfig?.googleMapsCenter?.lat, DEFAULT_GOOGLE_MAPS_CENTER.lat),
    lng: parseCoordinate(windowConfig?.googleMapsCenter?.lng, DEFAULT_GOOGLE_MAPS_CENTER.lng),
  },
  googleMapsZoom: parseZoom(windowConfig?.googleMapsZoom, DEFAULT_GOOGLE_MAPS_ZOOM),
  authEnabled: process.env.EXPO_PUBLIC_AUTH_ENABLED === "true",
  notificationsEnabled: process.env.EXPO_PUBLIC_NOTIFICATIONS_ENABLED === "true",
  visionPipelineMode: pipelineMode,
  visionDetectionMode: parseVisionDetectionMode(process.env.EXPO_PUBLIC_VISION_DETECTION_MODE, pipelineMode),
  visionNarrationMode: parseVisionNarrationMode(process.env.EXPO_PUBLIC_VISION_NARRATION_MODE, pipelineMode),
  onDeviceVisionRuntime: parseNativeVisionRuntime(process.env.EXPO_PUBLIC_VISION_ON_DEVICE_RUNTIME),
  onDeviceModelId: readEnv(process.env.EXPO_PUBLIC_VISION_ON_DEVICE_MODEL) || "yolo26n",
  devBuildEnabled: process.env.EXPO_PUBLIC_DEV_BUILD_ENABLED === "true",
  visionProxyUrl: readEnv(process.env.EXPO_PUBLIC_VISION_PROXY_URL),
  yoloApiUrl: readEnv(process.env.EXPO_PUBLIC_YOLO_API_URL),
  yoloApiKey: readEnv(process.env.EXPO_PUBLIC_YOLO_API_KEY),
  alemApiUrl: readEnv(process.env.EXPO_PUBLIC_ALEM_API_URL) || "https://llm.alem.ai/v1/chat/completions",
  alemModel: readEnv(process.env.EXPO_PUBLIC_ALEM_MODEL) || "alemllm",
  alemApiKey: readEnv(process.env.EXPO_PUBLIC_ALEM_API_KEY),
  visionDirectImageToLlm: process.env.EXPO_PUBLIC_VISION_DIRECT_IMAGE_TO_LLM === "true",
};

export const getVisionServiceMode = () =>
  appEnv.visionDetectionMode === "demo" && appEnv.visionNarrationMode === "local-template" ? "mock" : "remote";

export const getIntegrationReadiness = () => ({
  backendConfigured: appEnv.dataMode === "remote" && appEnv.backendBaseUrl.length > 0,
  authConfigured: appEnv.authEnabled,
  notificationsConfigured: appEnv.notificationsEnabled,
  mapsConfigured: appEnv.mapProvider !== "react-native-maps" || appEnv.googleMapsApiKey.length > 0,
  visionOnDeviceConfigured:
    appEnv.visionDetectionMode === "on-device-yolo" &&
    appEnv.devBuildEnabled &&
    appEnv.onDeviceVisionRuntime !== "mock-native",
  devBuildConfigured: appEnv.devBuildEnabled,
  visionRemoteConfigured:
    (appEnv.visionNarrationMode === "alem-direct" && appEnv.alemApiKey.length > 0) ||
    (appEnv.visionDetectionMode === "remote-yolo" && appEnv.yoloApiUrl.length > 0) ||
    (appEnv.visionNarrationMode === "backend-proxy" &&
      (appEnv.visionProxyUrl.length > 0 || appEnv.backendBaseUrl.length > 0)),
});
