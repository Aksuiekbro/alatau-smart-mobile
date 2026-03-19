import type { HazardReport, TrustLabel, TrustLabelStatus } from "../models/types";

const trustPriority: Record<TrustLabelStatus, number> = {
  verifiedByVenue: 5,
  verifiedByCommunity: 4,
  recentlyUpdated: 3,
  pendingModeration: 2,
  outdated: 1,
};

export const getTrustPriority = (trustLabel: TrustLabel) => trustPriority[trustLabel.status];

export const getTrustLabelText = (trustLabel: TrustLabel) => {
  switch (trustLabel.status) {
    case "verifiedByVenue":
      return "Проверено площадкой";
    case "verifiedByCommunity":
      return "Проверено сообществом";
    case "recentlyUpdated":
      return "Недавно обновлено";
    case "outdated":
      return "Нуждается в обновлении";
    case "pendingModeration":
      return "На модерации";
    default:
      return trustLabel.note;
  }
};

export const isPublicHazard = (hazard: HazardReport) => hazard.status === "verified";
