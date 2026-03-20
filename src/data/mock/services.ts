import { rankPlaces } from "../../domain/logic/search";
import { getAiSupportReply } from "../adapters/support-ai";
import { createRoutePlan } from "../../domain/logic/routes";
import * as Speech from "expo-speech";
import { getCachedGooglePlaceById, listCachedGooglePlaces, searchPlacesWithGoogle } from "../adapters/google-places";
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
    const localResults = rankPlaces({
      query,
      profile: state.userProfile,
      places: state.places,
      hazards: state.hazards,
      alerts: state.cityAlerts,
    });

    let googleResults = [] as Awaited<ReturnType<typeof searchPlacesWithGoogle>>;

    try {
      googleResults = await searchPlacesWithGoogle(query);
    } catch {
      googleResults = [];
    }

    const seenPlaceIds = new Set(localResults.map((result) => result.place.id));

    return [
      ...localResults,
      ...googleResults.filter((result) => !seenPlaceIds.has(result.place.id)),
    ].sort((left, right) => right.score - left.score);
  },
};

export const mockPlacesService: PlacesService = {
  async listPlaces() {
    await wait();
    return [...useAppStore.getState().places, ...listCachedGooglePlaces()];
  },
  async getPlaceById(id) {
    await wait();
    return useAppStore.getState().places.find((place) => place.id === id) ?? getCachedGooglePlaceById(id);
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
    const place = state.places.find((item) => item.id === placeId) ?? getCachedGooglePlaceById(placeId);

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
  async getAiSupportReply(message: string) {
    await wait();

    try {
      return await getAiSupportReply(message, useAppStore.getState().userProfile);
    } catch (error) {
      const fallback = await import("../../domain/logic/support-ai");

      return {
        ...fallback.buildLocalSupportReply(message, useAppStore.getState().userProfile),
        statusNote: error instanceof Error ? error.message : "AI support is temporarily unavailable.",
      };
    }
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
