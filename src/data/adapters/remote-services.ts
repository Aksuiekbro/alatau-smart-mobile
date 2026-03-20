import type {
  CityAlert,
  HazardReport,
  HazardStatus,
  RouteMode,
  SupportChannel,
} from "../../domain/models/types";
import type {
  CityContextService,
  HazardService,
  ModerationService,
  PlacesService,
  RoutingService,
  SearchService,
  SupportService,
} from "../../domain/services/contracts";
import { getAiSupportReply } from "./support-ai";
export { remoteVisionService } from "./vision-remote";

const notConfigured = (serviceName: string): never => {
  throw new Error(
    `${serviceName} is configured for remote mode, but no backend adapter is implemented yet. ` +
      `Switch EXPO_PUBLIC_DATA_MODE back to "mock" or implement the adapter in src/data/adapters/remote-services.ts.`,
  );
};

export const remoteSearchService: SearchService = {
  async searchPlaces() {
    return notConfigured("SearchService");
  },
};

export const remotePlacesService: PlacesService = {
  async listPlaces() {
    return notConfigured("PlacesService");
  },
  async getPlaceById() {
    return notConfigured("PlacesService");
  },
  async listSafePoints() {
    return notConfigured("PlacesService");
  },
};

export const remoteRoutingService: RoutingService = {
  async getRoutePlan(_placeId: string, _mode: RouteMode) {
    return notConfigured("RoutingService");
  },
};

export const remoteHazardService: HazardService = {
  async listHazards(): Promise<HazardReport[]> {
    return notConfigured("HazardService");
  },
  async submitHazardReport() {
    return notConfigured("HazardService");
  },
};

export const remoteSupportService: SupportService = {
  async requestSupport(_channel: SupportChannel, _message: string) {
    return notConfigured("SupportService");
  },
  async getAiSupportReply(message: string) {
    try {
      return await getAiSupportReply(message);
    } catch (error) {
      const fallback = await import("../../domain/logic/support-ai");

      return {
        ...fallback.buildLocalSupportReply(message),
        statusNote: error instanceof Error ? error.message : "AI support is temporarily unavailable.",
      };
    }
  },
};

export const remoteCityContextService: CityContextService = {
  async listAlerts(): Promise<CityAlert[]> {
    return notConfigured("CityContextService");
  },
};

export const remoteModerationService: ModerationService = {
  async moderateHazard(_id: string, _status: Exclude<HazardStatus, "pending">) {
    return notConfigured("ModerationService");
  },
};
