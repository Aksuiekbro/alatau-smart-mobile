import { rankPlaces } from "../../domain/logic/search";
import { createRoutePlan } from "../../domain/logic/routes";
import * as Speech from "expo-speech";
import type {
  HazardReport,
  HazardStatus,
  RouteMode,
  SupportChannel,
  VisionScanResult,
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
import { seedVisionScenes } from "./seed";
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

const scanResults: Record<string, VisionScanResult> = {
  "crosswalk-scene": {
    sceneId: "crosswalk-scene",
    detectedObjects: [
      { id: "obj-1", label: "светофор", confidence: 0.97, direction: "center", distanceText: "12 м впереди" },
      { id: "obj-2", label: "пешеход", confidence: 0.93, direction: "left", distanceText: "5 м слева" },
      { id: "obj-3", label: "свободный проход", confidence: 0.88, direction: "right", distanceText: "3 м справа" },
    ],
    narrative:
      "Впереди переход со светофором. Слева два пешехода, справа есть свободный и более спокойный проход к кнопке вызова сигнала.",
    recommendedAction: "Сместитесь немного вправо и двигайтесь к кнопке перехода.",
  },
  "cafe-entry-scene": {
    sceneId: "cafe-entry-scene",
    detectedObjects: [
      { id: "obj-4", label: "дверь", confidence: 0.98, direction: "center", distanceText: "6 м впереди" },
      { id: "obj-5", label: "скамья", confidence: 0.82, direction: "left", distanceText: "2 м слева" },
      { id: "obj-6", label: "скутер", confidence: 0.79, direction: "right", distanceText: "4 м справа" },
    ],
    narrative:
      "Перед вами вход в кафе без ступеней. Слева находится скамья, справа стоит скутер, но основной проход к двери остается свободным.",
    recommendedAction: "Продолжайте прямо к двери, держась немного левее центра.",
  },
  "hazard-scene": {
    sceneId: "hazard-scene",
    detectedObjects: [
      { id: "obj-7", label: "ограждение", confidence: 0.95, direction: "center", distanceText: "8 м впереди" },
      { id: "obj-8", label: "свободный обход", confidence: 0.84, direction: "left", distanceText: "4 м слева" },
      { id: "obj-9", label: "стойка помощи", confidence: 0.81, direction: "right", distanceText: "15 м справа" },
    ],
    narrative:
      "Впереди временное ограждение. Безопасный обход открывается слева, а стойка помощи находится дальше справа.",
    recommendedAction: "Поверните влево для обхода, если нужна помощь, ориентируйтесь на стойку справа.",
  },
};

export const mockVisionService: VisionService = {
  async listScenes() {
    await wait();
    return seedVisionScenes;
  },
  async scanScene(sceneId) {
    await wait();
    return scanResults[sceneId];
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
