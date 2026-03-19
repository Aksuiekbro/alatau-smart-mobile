import type { TrustLabel } from "../domain/models/types";
import { getTrustLabelText } from "../domain/logic/trust";

export const formatDistance = (meters: number) =>
  meters >= 1000 ? `${(meters / 1000).toFixed(1)} км` : `${meters} м`;

export const formatEta = (minutes: number) => `${minutes} мин`;

export const formatDateLabel = (value: string) =>
  new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
  }).format(new Date(value));

export const getTrustTone = (trustLabel: TrustLabel): "success" | "info" | "warning" => {
  if (trustLabel.status === "verifiedByVenue" || trustLabel.status === "verifiedByCommunity") {
    return "success";
  }

  if (trustLabel.status === "pendingModeration") {
    return "warning";
  }

  return "info";
};

export const formatTrustLabel = (trustLabel: TrustLabel) => getTrustLabelText(trustLabel);
