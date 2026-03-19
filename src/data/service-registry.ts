import { appEnv, getVisionServiceMode } from "../config/env";
import {
  mockCityContextService,
  mockHazardService,
  mockModerationService,
  mockPlacesService,
  mockRoutingService,
  mockSearchService,
  mockSupportService,
  mockVisionService,
} from "./mock/services";
import {
  remoteCityContextService,
  remoteHazardService,
  remoteModerationService,
  remotePlacesService,
  remoteRoutingService,
  remoteSearchService,
  remoteSupportService,
  remoteVisionService,
} from "./adapters/remote-services";

const dataMode = appEnv.dataMode;
const visionMode = getVisionServiceMode();

export const services = {
  mode: dataMode,
  visionMode,
  search: dataMode === "remote" ? remoteSearchService : mockSearchService,
  places: dataMode === "remote" ? remotePlacesService : mockPlacesService,
  routing: dataMode === "remote" ? remoteRoutingService : mockRoutingService,
  hazards: dataMode === "remote" ? remoteHazardService : mockHazardService,
  support: dataMode === "remote" ? remoteSupportService : mockSupportService,
  cityContext: dataMode === "remote" ? remoteCityContextService : mockCityContextService,
  moderation: dataMode === "remote" ? remoteModerationService : mockModerationService,
  vision: visionMode === "remote" ? remoteVisionService : mockVisionService,
};
