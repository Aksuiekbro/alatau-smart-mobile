export type DataMode = "mock" | "remote";
export type MapProvider = "react-native-maps" | "google-maps" | "mapbox";
export type VisionPipelineMode =
  | "mock-yolo-llm-tts"
  | "alem-demo-llm"
  | "yolo-alem-direct"
  | "backend-proxy";

const parseDataMode = (value?: string): DataMode => (value === "remote" ? "remote" : "mock");
const readEnv = (value?: string) => value?.trim() ?? "";

const parseMapProvider = (value?: string): MapProvider => {
  if (value === "google-maps" || value === "mapbox") {
    return value;
  }

  return "react-native-maps";
};

const parseVisionPipelineMode = (value?: string): VisionPipelineMode => {
  if (value === "alem-demo-llm" || value === "yolo-alem-direct" || value === "backend-proxy") {
    return value;
  }

  return "mock-yolo-llm-tts";
};

export const appEnv = {
  appName: "Alatau Smart",
  dataMode: parseDataMode(process.env.EXPO_PUBLIC_DATA_MODE),
  backendBaseUrl: readEnv(process.env.EXPO_PUBLIC_API_BASE_URL),
  mapProvider: parseMapProvider(process.env.EXPO_PUBLIC_MAP_PROVIDER),
  authEnabled: process.env.EXPO_PUBLIC_AUTH_ENABLED === "true",
  notificationsEnabled: process.env.EXPO_PUBLIC_NOTIFICATIONS_ENABLED === "true",
  visionPipelineMode: parseVisionPipelineMode(process.env.EXPO_PUBLIC_VISION_PIPELINE_MODE),
  visionProxyUrl: readEnv(process.env.EXPO_PUBLIC_VISION_PROXY_URL),
  yoloApiUrl: readEnv(process.env.EXPO_PUBLIC_YOLO_API_URL),
  yoloApiKey: readEnv(process.env.EXPO_PUBLIC_YOLO_API_KEY),
  alemApiUrl: readEnv(process.env.EXPO_PUBLIC_ALEM_API_URL) || "https://llm.alem.ai/v1/chat/completions",
  alemModel: readEnv(process.env.EXPO_PUBLIC_ALEM_MODEL) || "alemllm",
  alemApiKey: readEnv(process.env.EXPO_PUBLIC_ALEM_API_KEY),
};

export const getVisionServiceMode = () => (appEnv.visionPipelineMode === "mock-yolo-llm-tts" ? "mock" : "remote");

export const getIntegrationReadiness = () => ({
  backendConfigured: appEnv.dataMode === "remote" && appEnv.backendBaseUrl.length > 0,
  authConfigured: appEnv.authEnabled,
  notificationsConfigured: appEnv.notificationsEnabled,
  mapsConfigured: appEnv.mapProvider !== "react-native-maps",
  visionRemoteConfigured:
    (appEnv.visionPipelineMode === "alem-demo-llm" && appEnv.alemApiKey.length > 0) ||
    (appEnv.visionPipelineMode === "yolo-alem-direct" &&
      (appEnv.yoloApiUrl.length > 0 || appEnv.alemApiKey.length > 0)) ||
    (appEnv.visionPipelineMode === "backend-proxy" &&
      (appEnv.visionProxyUrl.length > 0 || appEnv.backendBaseUrl.length > 0)),
});
