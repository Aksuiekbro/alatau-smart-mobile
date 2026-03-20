import type {
  CityAlert,
  HazardReport,
  HazardStatus,
  Place,
  RankedPlaceResult,
  RouteMode,
  RoutePlan,
  SafePoint,
  SupportChannel,
  SupportAssistantReply,
  VolunteerSupportRequest,
  VisionCaptureInput,
  VisionScanResult,
  VisionScene,
} from "../models/types";

export interface SearchService {
  searchPlaces(query: string): Promise<RankedPlaceResult[]>;
}

export interface PlacesService {
  listPlaces(): Promise<Place[]>;
  getPlaceById(id: string): Promise<Place | undefined>;
  listSafePoints(): Promise<SafePoint[]>;
}

export interface RoutingService {
  getRoutePlan(placeId: string, mode: RouteMode): Promise<RoutePlan | undefined>;
}

export interface HazardService {
  listHazards(): Promise<HazardReport[]>;
  submitHazardReport(input: Omit<HazardReport, "id" | "reportedAt" | "status" | "trustLabel">): Promise<HazardReport>;
}

export interface SupportService {
  requestSupport(channel: SupportChannel, message: string): Promise<VolunteerSupportRequest>;
  getAiSupportReply(message: string): Promise<SupportAssistantReply>;
}

export interface CityContextService {
  listAlerts(): Promise<CityAlert[]>;
}

export interface ModerationService {
  moderateHazard(id: string, status: Exclude<HazardStatus, "pending">): Promise<HazardReport | undefined>;
}

export interface VisionService {
  listScenes(): Promise<VisionScene[]>;
  scanScene(sceneId: string): Promise<VisionScanResult | undefined>;
  analyzeCapture(input: VisionCaptureInput): Promise<VisionScanResult>;
  speakNarrative(text: string): Promise<void>;
}
