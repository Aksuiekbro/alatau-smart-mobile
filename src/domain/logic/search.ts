import type {
  AccessibilityTag,
  CityAlert,
  HazardReport,
  Place,
  RankedPlaceResult,
  SearchIntent,
  UserProfile,
} from "../models/types";
import { getTrustPriority, isPublicHazard } from "./trust";

const normalize = (value: string) => value.trim().toLowerCase();

export const parseSearchIntent = (query: string): SearchIntent => {
  const text = normalize(query);

  const desiredKinds: Place["kind"][] = [];
  const requiredTags: AccessibilityTag[] = [];

  if (text.includes("cafe") || text.includes("кафе")) {
    desiredKinds.push("cafe");
  }
  if (text.includes("clinic") || text.includes("клиник")) {
    desiredKinds.push("clinic");
  }
  if (text.includes("pharmacy") || text.includes("аптек")) {
    desiredKinds.push("pharmacy");
  }

  if (text.includes("wheelchair") || text.includes("коляск")) {
    requiredTags.push("wheelchair");
  }

  if (text.includes("quiet") || text.includes("calm") || text.includes("тих") || text.includes("спокой")) {
    requiredTags.push("sensoryFriendly");
  }

  if (text.includes("step-free") || text.includes("без ступ") || text.includes("пандус")) {
    requiredTags.push("wheelchair");
  }

  return {
    rawQuery: query,
    desiredKinds,
    requiredTags,
    requireStepFree:
      text.includes("step-free") || text.includes("без ступ") || text.includes("безбарьер"),
    requireElevator: text.includes("elevator") || text.includes("лифт"),
    preferQuiet:
      text.includes("quiet") || text.includes("low-noise") || text.includes("тих") || text.includes("спокой"),
    preferCalmRoute:
      text.includes("calm route") || text.includes("спокойный маршрут") || text.includes("calm"),
  };
};

const getHazardPenalty = (place: Place, hazards: HazardReport[]) =>
  hazards
    .filter((hazard) => place.nearbyHazardIds.includes(hazard.id))
    .filter(isPublicHazard)
    .reduce((total, hazard) => {
      if (hazard.severity === "critical") {
        return total + 22;
      }
      if (hazard.severity === "warning") {
        return total + 14;
      }
      return total + 7;
    }, 0);

const getProfileFitScore = (place: Place, profile?: UserProfile | null) => {
  if (!profile) {
    return 0;
  }

  let score = 0;

  if (profile.selectedTags.includes("wheelchair")) {
    score += place.accessibility.stepFreeEntrance ? 24 : -30;
    score += place.accessibility.elevator ? 8 : -6;
  }

  if (profile.selectedTags.includes("sensoryFriendly") || profile.selectedTags.includes("anxietySupport")) {
    score += place.accessibility.quietZone ? 16 : -8;
    score += place.accessibility.crowdLevel === "low" ? 10 : place.accessibility.crowdLevel === "high" ? -12 : 0;
  }

  if (profile.selectedTags.includes("lowVision")) {
    score += place.accessibility.lighting === "balanced" ? 10 : 4;
    score += place.accessibility.tactileGuidance ? 8 : 0;
  }

  if (profile.selectedTags.includes("hearingSupport")) {
    score += place.accessibility.audibleSignals ? 2 : 0;
  }

  if (profile.selectedTags.includes("elderly") || profile.selectedTags.includes("temporaryInjury")) {
    score += place.accessibility.seatingAvailable ? 8 : 0;
    score += place.accessibility.surfaceQuality === "excellent" || place.accessibility.surfaceQuality === "good" ? 8 : -6;
  }

  return score;
};

const getAlertAdjustment = (place: Place, profile: UserProfile | null | undefined, alerts: CityAlert[]) => {
  if (!profile) {
    return 0;
  }

  return alerts.reduce((total, alert) => {
    if (alert.type === "smog" && alert.severity !== "info") {
      const sensitive =
        profile.selectedTags.includes("elderly") ||
        profile.selectedTags.includes("temporaryInjury") ||
        profile.selectedTags.includes("anxietySupport");

      if (sensitive && alert.indoorPreferred) {
        return total + (place.kind === "cafe" || place.kind === "clinic" ? 10 : -4);
      }
    }

    return total;
  }, 0);
};

export const rankPlaces = ({
  query,
  profile,
  places,
  hazards,
  alerts,
}: {
  query: string;
  profile?: UserProfile | null;
  places: Place[];
  hazards: HazardReport[];
  alerts: CityAlert[];
}): RankedPlaceResult[] => {
  const intent = parseSearchIntent(query);

  return places
    .map((place) => {
      let score = 100;
      const reasons: string[] = [];

      score -= place.distanceMeters / 35;
      score += getTrustPriority(place.trustLabel) * 4;
      score += getProfileFitScore(place, profile);
      score += getAlertAdjustment(place, profile, alerts);
      score -= getHazardPenalty(place, hazards);

      if (intent.desiredKinds.length > 0 && intent.desiredKinds.includes(place.kind)) {
        score += 26;
        reasons.push("Подходит по типу места");
      }

      if (intent.requireStepFree) {
        score += place.accessibility.stepFreeEntrance ? 18 : -40;
        if (place.accessibility.stepFreeEntrance) {
          reasons.push("Есть вход без ступеней");
        }
      }

      if (intent.requireElevator) {
        score += place.accessibility.elevator ? 16 : -14;
        if (place.accessibility.elevator) {
          reasons.push("Есть лифт");
        }
      }

      if (intent.preferQuiet) {
        score += place.accessibility.quietZone ? 16 : -12;
        if (place.accessibility.quietZone) {
          reasons.push("Тихая зона");
        }
      }

      if (intent.requiredTags.some((tag) => place.tags.includes(tag))) {
        score += 12;
        reasons.push("Совпадает с вашими потребностями");
      }

      if (intent.preferCalmRoute) {
        score += place.safePointIds.length > 0 ? 10 : -6;
        if (place.safePointIds.length > 0) {
          reasons.push("По пути есть спокойные точки");
        }
      }

      if (place.trustLabel.status === "verifiedByVenue" || place.trustLabel.status === "verifiedByCommunity") {
        reasons.push("Данные подтверждены");
      }

      return { place, score, reasons };
    })
    .sort((left, right) => right.score - left.score);
};
