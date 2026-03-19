import type {
  CityAlert,
  HazardReport,
  Place,
  RouteInstruction,
  RouteMode,
  RoutePlan,
  SafePoint,
  UserProfile,
} from "../models/types";
import { isPublicHazard } from "./trust";

const routeOffsets: Record<RouteMode, { eta: number; distance: number }> = {
  accessible: { eta: 3, distance: 120 },
  calm: { eta: 5, distance: 180 },
  fast: { eta: 0, distance: 0 },
};

const buildInstructions = ({
  place,
  safePoints,
  routeMode,
  warnings,
}: {
  place: Place;
  safePoints: SafePoint[];
  routeMode: RouteMode;
  warnings: string[];
}): RouteInstruction[] => {
  const firstSafePoint = safePoints[0];
  const secondSafePoint = safePoints[1];

  return [
    {
      id: `${place.id}-start`,
      text: "Стартуйте по широкой аллее и держитесь правой стороны.",
      shortText: "Держитесь правой стороны аллеи",
      distanceMeters: 120,
      safePointId: firstSafePoint?.id,
    },
    {
      id: `${place.id}-mid-1`,
      text:
        routeMode === "calm"
          ? `Через 120 метров сделайте короткую паузу у точки "${firstSafePoint?.name ?? "безопасная точка"}".`
          : "Через 120 метров продолжайте прямо к следующему ориентиру.",
      shortText: routeMode === "calm" ? "Короткая пауза у безопасной точки" : "Продолжайте прямо",
      distanceMeters: 120,
      safePointId: firstSafePoint?.id,
      warning: warnings[0],
    },
    {
      id: `${place.id}-mid-2`,
      text:
        routeMode === "accessible"
          ? "Сверните к пандусу и избегайте бордюра слева."
          : "Сверните мягко влево к тихому переходу.",
      shortText: routeMode === "accessible" ? "К пандусу" : "К тихому переходу",
      distanceMeters: 90,
      safePointId: secondSafePoint?.id,
    },
    {
      id: `${place.id}-arrive`,
      text: `Вы на месте. Вход: ${place.entryGuidance}`,
      shortText: "Вы на месте",
      distanceMeters: 20,
    },
  ];
};

export const createRoutePlan = ({
  place,
  routeMode,
  safePoints,
  hazards,
  alerts,
  profile,
}: {
  place: Place;
  routeMode: RouteMode;
  safePoints: SafePoint[];
  hazards: HazardReport[];
  alerts: CityAlert[];
  profile?: UserProfile | null;
}): RoutePlan => {
  const nearbySafePoints = safePoints.filter((safePoint) => place.safePointIds.includes(safePoint.id));
  const routeHazards = hazards.filter(
    (hazard) => place.nearbyHazardIds.includes(hazard.id) && isPublicHazard(hazard),
  );

  const warnings = routeHazards.map((hazard) => `${hazard.title}: ${hazard.locationName}`);
  const adjustments: string[] = [];

  if (routeMode === "calm") {
    adjustments.push("Маршрут ведет через более тихие участки и безопасные точки.");
  }

  if (routeMode === "accessible") {
    adjustments.push("Учитываются пандусы, покрытие и вход без ступеней.");
  }

  if (
    alerts.some((alert) => alert.type === "smog" && alert.severity !== "info") &&
    (profile?.selectedTags.includes("elderly") ||
      profile?.selectedTags.includes("temporaryInjury") ||
      profile?.selectedTags.includes("anxietySupport"))
  ) {
    adjustments.push("Предпочтение отдается более закрытым и менее загруженным участкам.");
  }

  return {
    id: `${place.id}-${routeMode}`,
    placeId: place.id,
    mode: routeMode,
    title:
      routeMode === "calm"
        ? `Спокойный маршрут до ${place.name}`
        : routeMode === "accessible"
          ? `Доступный маршрут до ${place.name}`
          : `Быстрый маршрут до ${place.name}`,
    etaMinutes: place.etaMinutes + routeOffsets[routeMode].eta,
    distanceMeters: place.distanceMeters + routeOffsets[routeMode].distance,
    warnings,
    adjustments,
    safePointIds: nearbySafePoints.map((safePoint) => safePoint.id),
    instructions: buildInstructions({ place, safePoints: nearbySafePoints, routeMode, warnings }),
    previewPolyline: [
      place.coordinates,
      {
        latitude: place.coordinates.latitude - 0.002,
        longitude: place.coordinates.longitude - 0.003,
      },
      {
        latitude: place.coordinates.latitude - 0.0035,
        longitude: place.coordinates.longitude - 0.005,
      },
    ],
  };
};
