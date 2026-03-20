import { appEnv } from "../../config/env";
import { parseSearchIntent } from "../../domain/logic/search";
import type { Coordinates, Place, RankedPlaceResult } from "../../domain/models/types";

type GooglePlacesDisplayName = {
  text?: string;
};

type GooglePlaceLocation = {
  latitude?: number;
  longitude?: number;
};

type GooglePlace = {
  id?: string;
  displayName?: GooglePlacesDisplayName;
  formattedAddress?: string;
  location?: GooglePlaceLocation;
  primaryType?: string;
  types?: string[];
  googleMapsUri?: string;
};

type GooglePlacesResponse = {
  places?: GooglePlace[];
};

const GOOGLE_PLACES_FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.location",
  "places.primaryType",
  "places.types",
  "places.googleMapsUri",
].join(",");

const GOOGLE_PLACES_TEXT_SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";
const GOOGLE_PLACES_NEARBY_SEARCH_URL = "https://places.googleapis.com/v1/places:searchNearby";
const SEARCH_RADIUS_METERS = 5000;

const googlePlacesCache = new Map<string, Place>();
let searchOrigin: Coordinates = {
  latitude: appEnv.googleMapsCenter.lat,
  longitude: appEnv.googleMapsCenter.lng,
};
let searchOriginLabel = "центр поиска Alatau Smart";

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

const getSearchOrigin = () => searchOrigin;
const usesDeviceLocation = () => searchOriginLabel === "геолокация устройства";

export const setGooglePlacesSearchOrigin = (coordinates: Coordinates, label = "геолокация устройства") => {
  searchOrigin = coordinates;
  searchOriginLabel = label;
};

export const resetGooglePlacesSearchOrigin = () => {
  searchOrigin = {
    latitude: appEnv.googleMapsCenter.lat,
    longitude: appEnv.googleMapsCenter.lng,
  };
  searchOriginLabel = "центр поиска Alatau Smart";
};

export const getGooglePlacesSearchOriginLabel = () => searchOriginLabel;

const getDistanceMeters = (latitude: number, longitude: number) => {
  const earthRadiusMeters = 6371000;
  const origin = getSearchOrigin();
  const latitudeDelta = toRadians(latitude - origin.latitude);
  const longitudeDelta = toRadians(longitude - origin.longitude);
  const originLatitude = toRadians(origin.latitude);
  const destinationLatitude = toRadians(latitude);

  const a =
    Math.sin(latitudeDelta / 2) * Math.sin(latitudeDelta / 2) +
    Math.cos(originLatitude) *
      Math.cos(destinationLatitude) *
      Math.sin(longitudeDelta / 2) *
      Math.sin(longitudeDelta / 2);

  return Math.round(earthRadiusMeters * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

const resolvePlaceKind = (types: string[] = []): Place["kind"] => {
  if (types.includes("pharmacy") || types.includes("drugstore")) {
    return "pharmacy";
  }

  if (
    types.includes("hospital") ||
    types.includes("doctor") ||
    types.includes("medical_lab") ||
    types.includes("dentist")
  ) {
    return "clinic";
  }

  if (
    types.includes("train_station") ||
    types.includes("subway_station") ||
    types.includes("bus_station") ||
    types.includes("transit_station")
  ) {
    return "transitHub";
  }

  if (
    types.includes("community_center") ||
    types.includes("library") ||
    types.includes("cultural_center")
  ) {
    return "communityCenter";
  }

  return "cafe";
};

const buildDescription = (kind: Place["kind"], address: string) => {
  const locationLabel = usesDeviceLocation() ? "вашим местоположением" : "выбранным центром поиска";

  if (kind === "pharmacy") {
    return `Найдено через Google Places рядом с ${locationLabel}. ${address}`;
  }

  if (kind === "clinic") {
    return `Медицинская точка из Google Places рядом с ${locationLabel}. ${address}`;
  }

  if (kind === "transitHub") {
    return `Транспортная точка из Google Places рядом с ${locationLabel}. ${address}`;
  }

  if (kind === "communityCenter") {
    return `Общественное пространство из Google Places рядом с ${locationLabel}. ${address}`;
  }

  return `Место из Google Places рядом с ${locationLabel}. ${address}`;
};

const mapGooglePlaceToPlace = (item: GooglePlace): Place | null => {
  const latitude = item.location?.latitude;
  const longitude = item.location?.longitude;
  const name = item.displayName?.text?.trim();

  if (
    !item.id ||
    !name ||
    typeof latitude !== "number" ||
    !Number.isFinite(latitude) ||
    typeof longitude !== "number" ||
    !Number.isFinite(longitude)
  ) {
    return null;
  }

  const types = [item.primaryType, ...(item.types ?? [])].filter((value): value is string => Boolean(value));
  const kind = resolvePlaceKind(types);
  const distanceMeters = Math.max(getDistanceMeters(latitude, longitude), 50);

  return {
    id: `google-${item.id}`,
    name,
    kind,
    description: buildDescription(kind, item.formattedAddress ?? "Адрес не указан."),
    address: item.formattedAddress ?? "Адрес не указан",
    coordinates: {
      latitude,
      longitude,
    },
    distanceMeters,
    etaMinutes: Math.max(1, Math.round(distanceMeters / 80)),
    tags: [],
    trustLabel: {
      status: "recentlyUpdated",
      source: "system",
      updatedAt: new Date().toISOString(),
      note: "Найдено через Google Places API",
    },
    lastUpdated: new Date().toISOString(),
    accessibility: {
      stepFreeEntrance: false,
      elevator: false,
      accessibleRestroom: false,
      surfaceQuality: "good",
      quietZone: false,
      lighting: "balanced",
      tactileGuidance: false,
      audibleSignals: false,
      doorwayWidthCm: 90,
      crowdLevel: "medium",
      seatingAvailable: false,
    },
    photos: [],
    entryGuidance:
      item.googleMapsUri && item.formattedAddress
        ? `Проверьте вход и маршрут по Google Maps: ${item.formattedAddress}`
        : "Проверьте вход на месте или откройте внешний навигатор.",
    last20MetersGuidance: "Последние метры лучше уточнить через внешнюю карту или визуально на месте.",
    safePointIds: [],
    nearbyHazardIds: [],
  };
};

const rankGooglePlace = (place: Place, query: string): RankedPlaceResult => {
  const intent = parseSearchIntent(query);
  const reasons = ["Найдено через Google Places"];
  let score = 1000 - place.distanceMeters / 10;

  if (intent.desiredKinds.includes(place.kind)) {
    score += 50;
    reasons.push("Совпадает с типом запроса");
  }

  if (place.distanceMeters <= 1000) {
    reasons.push("Близко к центру поиска");
  }

  if (intent.requireStepFree || intent.requireElevator || intent.preferQuiet) {
    reasons.push("Доступность нужно подтвердить вручную");
  }

  return {
    place,
    score,
    reasons,
  };
};

const buildTextSearchBody = (query: string) => ({
  textQuery: query,
  pageSize: 8,
  languageCode: "ru",
  locationBias: {
    circle: {
      center: getSearchOrigin(),
      radius: SEARCH_RADIUS_METERS,
    },
  },
});

const kindToIncludedTypes: Record<Place["kind"], string[]> = {
  cafe: ["cafe"],
  clinic: ["hospital", "doctor"],
  pharmacy: ["pharmacy"],
  transitHub: ["transit_station"],
  communityCenter: ["community_center"],
};

const buildNearbySearchBody = (query: string) => {
  const intent = parseSearchIntent(query);
  const includedTypes = Array.from(
    new Set(intent.desiredKinds.flatMap((kind) => kindToIncludedTypes[kind] ?? [])),
  );

  return {
    maxResultCount: 8,
    rankPreference: "DISTANCE",
    languageCode: "ru",
    ...(includedTypes.length > 0 ? { includedTypes } : {}),
    locationRestriction: {
      circle: {
        center: getSearchOrigin(),
        radius: SEARCH_RADIUS_METERS,
      },
    },
  };
};

const isNearestQuery = (query: string) => {
  const normalized = query.trim().toLowerCase();

  return (
    normalized.includes("nearest") ||
    normalized.includes("near me") ||
    normalized.includes("nearby") ||
    normalized.includes("closest") ||
    normalized.includes("рядом") ||
    normalized.includes("ближай") ||
    normalized.includes("поблизости")
  );
};

const fetchGooglePlaces = async (url: string, body: Record<string, unknown>) => {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": appEnv.googleMapsApiKey,
      "X-Goog-FieldMask": GOOGLE_PLACES_FIELD_MASK,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Google Places request failed: ${response.status}`);
  }

  return (await response.json()) as GooglePlacesResponse;
};

export const searchPlacesWithGoogle = async (query: string): Promise<RankedPlaceResult[]> => {
  if (!appEnv.googleMapsApiKey || !query.trim()) {
    return [];
  }

  const payload = isNearestQuery(query)
    ? await fetchGooglePlaces(GOOGLE_PLACES_NEARBY_SEARCH_URL, buildNearbySearchBody(query))
    : await fetchGooglePlaces(GOOGLE_PLACES_TEXT_SEARCH_URL, buildTextSearchBody(query));

  const places = (payload.places ?? [])
    .map(mapGooglePlaceToPlace)
    .filter((item): item is Place => Boolean(item));

  places.forEach((place) => {
    googlePlacesCache.set(place.id, place);
  });

  return places.map((place) => rankGooglePlace(place, query)).sort((left, right) => right.score - left.score);
};

export const getCachedGooglePlaceById = (id: string) => googlePlacesCache.get(id);

export const listCachedGooglePlaces = () => Array.from(googlePlacesCache.values());
