import { seedCityAlerts, seedHazards, seedPlaces, seedSafePoints } from "../../src/data/mock/seed";
import { createRoutePlan } from "../../src/domain/logic/routes";

describe("createRoutePlan", () => {
  it("adds calm-route adjustments and safe points", () => {
    const route = createRoutePlan({
      place: seedPlaces[0],
      routeMode: "calm",
      safePoints: seedSafePoints,
      hazards: seedHazards,
      alerts: seedCityAlerts,
      profile: {
        language: "ru",
        selectedTags: ["wheelchair", "sensoryFriendly"],
        calmModeDefault: true,
        hazardSensitivity: "high",
        preferredInstructionStyle: "simple",
        reducedMotion: true,
        highContrast: true,
      },
    });

    expect(route.mode).toBe("calm");
    expect(route.safePointIds.length).toBeGreaterThan(0);
    expect(route.adjustments.some((item) => item.includes("тих"))).toBe(true);
  });
});
