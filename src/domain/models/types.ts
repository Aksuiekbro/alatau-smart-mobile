export type AccessibilityTag =
  | "wheelchair"
  | "lowVision"
  | "hearingSupport"
  | "sensoryFriendly"
  | "stroller"
  | "elderly"
  | "temporaryInjury"
  | "anxietySupport";

export type RouteMode = "accessible" | "calm" | "fast";
export type HazardStatus = "pending" | "verified" | "rejected";
export type SupportChannel = "text" | "call" | "video" | "assistive";
export type EmergencyModeType = "inactive" | "panic" | "earthquake";
export type VerificationSource = "venue" | "community" | "system" | "moderator";

export type TrustLabelStatus =
  | "verifiedByVenue"
  | "verifiedByCommunity"
  | "recentlyUpdated"
  | "outdated"
  | "pendingModeration";

export type SurfaceQuality = "excellent" | "good" | "uneven" | "poor";
export type LightingLevel = "soft" | "balanced" | "bright";
export type CrowdLevel = "low" | "medium" | "high";
export type AlertSeverity = "info" | "warning" | "critical";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface UserProfile {
  name?: string;
  language: "ru";
  selectedTags: AccessibilityTag[];
  calmModeDefault: boolean;
  hazardSensitivity: "low" | "medium" | "high";
  preferredInstructionStyle: "simple" | "map" | "textOnly";
  reducedMotion: boolean;
  highContrast: boolean;
}

export interface TrustLabel {
  status: TrustLabelStatus;
  source: VerificationSource;
  updatedAt: string;
  note: string;
}

export interface PlaceAccessibilityAttributes {
  stepFreeEntrance: boolean;
  elevator: boolean;
  accessibleRestroom: boolean;
  surfaceQuality: SurfaceQuality;
  quietZone: boolean;
  lighting: LightingLevel;
  tactileGuidance: boolean;
  audibleSignals: boolean;
  doorwayWidthCm: number;
  crowdLevel: CrowdLevel;
  seatingAvailable: boolean;
}

export interface PlacePhoto {
  id: string;
  alt: string;
  uri: string;
}

export interface Place {
  id: string;
  name: string;
  kind: "cafe" | "clinic" | "pharmacy" | "transitHub" | "communityCenter";
  description: string;
  address: string;
  coordinates: Coordinates;
  distanceMeters: number;
  etaMinutes: number;
  tags: AccessibilityTag[];
  trustLabel: TrustLabel;
  lastUpdated: string;
  accessibility: PlaceAccessibilityAttributes;
  photos: PlacePhoto[];
  entryGuidance: string;
  last20MetersGuidance: string;
  safePointIds: string[];
  nearbyHazardIds: string[];
}

export interface SafePoint {
  id: string;
  name: string;
  type:
    | "quietWaitingZone"
    | "indoorTransitPoint"
    | "helpDesk"
    | "volunteerPoint"
    | "medicalSupportPoint";
  notes: string;
  coordinates: Coordinates;
  distanceMeters: number;
  isOpen: boolean;
  routeHint: string;
  tags: AccessibilityTag[];
}

export interface HazardReport {
  id: string;
  title: string;
  description: string;
  locationName: string;
  coordinates: Coordinates;
  type:
    | "blockedSidewalk"
    | "brokenRamp"
    | "puddles"
    | "scootersBlockingPath"
    | "constructionFence"
    | "slipperySurface"
    | "closedEntrance"
    | "inaccessibleCurb";
  photoUri?: string;
  status: HazardStatus;
  reportedAt: string;
  severity: AlertSeverity;
  trustLabel: TrustLabel;
}

export interface CityAlert {
  id: string;
  type: "smog" | "mobility" | "weather" | "earthquake";
  title: string;
  description: string;
  severity: AlertSeverity;
  recommendedTags: AccessibilityTag[];
  indoorPreferred: boolean;
}

export interface RouteInstruction {
  id: string;
  text: string;
  shortText: string;
  distanceMeters: number;
  warning?: string;
  safePointId?: string;
}

export interface RoutePlan {
  id: string;
  placeId: string;
  mode: RouteMode;
  title: string;
  etaMinutes: number;
  distanceMeters: number;
  warnings: string[];
  adjustments: string[];
  safePointIds: string[];
  instructions: RouteInstruction[];
  previewPolyline: Coordinates[];
}

export interface SavedRoute {
  id: string;
  label: string;
  destinationPlaceId: string;
  mode: RouteMode;
  accessibilityMode: AccessibilityTag[];
  lastUsedAt: string;
}

export interface VolunteerSupportRequest {
  id: string;
  channel: SupportChannel;
  status: "draft" | "open" | "connected";
  message: string;
  createdAt: string;
}

export interface SupportAssistantReply {
  message: string;
  sourceLabel?: string;
  statusNote?: string;
}

export interface EmergencyState {
  mode: EmergencyModeType;
  isActive: boolean;
  nearestSafeZoneId?: string;
  instructions: string[];
}

export interface DetectedObject {
  id: string;
  label: string;
  confidence: number;
  direction: "left" | "center" | "right";
  distanceText: string;
}

export interface VisionScene {
  id: string;
  name: string;
  description: string;
  imageHint: string;
  imageUrl?: string;
}

export interface VisionCaptureInput {
  uri: string;
  base64?: string;
  mimeType?: string;
  width?: number;
  height?: number;
}

export interface VisionScanResult {
  sceneId: string;
  detectedObjects: DetectedObject[];
  narrative: string;
  recommendedAction: string;
  sourceLabel?: string;
  statusNote?: string;
}

export interface SearchIntent {
  rawQuery: string;
  desiredKinds: Place["kind"][];
  requiredTags: AccessibilityTag[];
  requireStepFree: boolean;
  requireElevator: boolean;
  preferQuiet: boolean;
  preferCalmRoute: boolean;
}

export interface RankedPlaceResult {
  place: Place;
  score: number;
  reasons: string[];
}
