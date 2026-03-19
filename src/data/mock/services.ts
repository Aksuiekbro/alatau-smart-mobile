import { rankPlaces } from "../../domain/logic/search";
import { createRoutePlan } from "../../domain/logic/routes";
import * as Speech from "expo-speech";
import type {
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
  VisionService,
} from "../../domain/services/contracts";
import { seedVisionScanResults, seedVisionScenes } from "./seed";
import { useAppStore } from "../../store/use-app-store";

const wait = async () => {
  await Promise.resolve();
};

export const mockSearchService: SearchService = {
  async searchPlaces(query) {
    await wait();
    const state = useAppStore.getState();

    return rankPlaces({
      query,
      profile: state.userProfile,
      places: state.places,
      hazards: state.hazards,
      alerts: state.cityAlerts,
    });
  },
};

export const mockPlacesService: PlacesService = {
  async listPlaces() {
    await wait();
    return useAppStore.getState().places;
  },
  async getPlaceById(id) {
    await wait();
    return useAppStore.getState().places.find((place) => place.id === id);
  },
  async listSafePoints() {
    await wait();
    return useAppStore.getState().safePoints;
  },
};

export const mockRoutingService: RoutingService = {
  async getRoutePlan(placeId, mode) {
    await wait();
    const state = useAppStore.getState();
    const place = state.places.find((item) => item.id === placeId);

    if (!place) {
      return undefined;
    }

    return createRoutePlan({
      place,
      routeMode: mode as RouteMode,
      safePoints: state.safePoints,
      hazards: state.hazards,
      alerts: state.cityAlerts,
      profile: state.userProfile,
    });
  },
};

export const mockHazardService: HazardService = {
  async listHazards() {
    await wait();
    return useAppStore.getState().hazards;
  },
  async submitHazardReport(input) {
    await wait();
    return useAppStore.getState().submitHazardReport(input);
  },
};

export const mockSupportService: SupportService = {
  async requestSupport(channel: SupportChannel, message: string) {
    await wait();
    return useAppStore.getState().requestSupport(channel, message);
  },
};

export const mockCityContextService: CityContextService = {
  async listAlerts() {
    await wait();
    return useAppStore.getState().cityAlerts;
  },
};

export const mockModerationService: ModerationService = {
  async moderateHazard(id: string, status: Exclude<HazardStatus, "pending">) {
    await wait();
    return useAppStore.getState().moderateHazard(id, status);
  },
};

export const mockVisionService: VisionService = {
  async listScenes() {
    await wait();
    return seedVisionScenes;
  },
  async scanScene(sceneId) {
    await wait();
    return seedVisionScanResults[sceneId];
  },
  async analyzeCapture() {
    await wait();

    return {
      ...seedVisionScanResults["crosswalk-scene"],
      sceneId: "live-camera",
      sourceLabel: "Mock camera assist",
      statusNote: "В mock-режиме живая камера использует демонстрационный сценарий до подключения реального YOLO.",
    };
  },
  async speakNarrative(text) {
    await wait();
    await Speech.speak(text, {
      language: "ru-RU",
      rate: 0.95,
    });
  },
};

export const getPublicHazards = (hazards: HazardReport[]) =>
  hazards.filter((hazard) => hazard.status === "verified" || hazard.status === "pending");
