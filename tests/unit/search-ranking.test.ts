import { seedCityAlerts, seedHazards, seedPlaces } from "../../src/data/mock/seed";
import { rankPlaces } from "../../src/domain/logic/search";

describe("rankPlaces", () => {
  it("prioritizes a quiet step-free cafe for wheelchair and sensory-friendly needs", () => {
    const results = rankPlaces({
      query: "quiet cafe with step-free entrance",
      profile: {
        language: "ru",
        selectedTags: ["wheelchair", "sensoryFriendly"],
        calmModeDefault: true,
        hazardSensitivity: "high",
        preferredInstructionStyle: "simple",
        reducedMotion: true,
        highContrast: true,
      },
      places: seedPlaces,
      hazards: seedHazards,
      alerts: seedCityAlerts,
    });

    expect(results[0]?.place.id).toBe("quiet-cup");
    expect(results[0]?.reasons).toContain("Есть вход без ступеней");
  });
});
