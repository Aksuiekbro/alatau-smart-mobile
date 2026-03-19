import { onDeviceObjectDetector } from "../../src/data/adapters/vision-on-device";
import { seedVisionScenes } from "../../src/data/mock/seed";

describe("on-device vision detector", () => {
  it("falls back safely when native runtime is not enabled", async () => {
    const available = await onDeviceObjectDetector.isAvailable();
    const result = await onDeviceObjectDetector.detectScene(seedVisionScenes[0]);

    expect(available).toBe(false);
    expect(result.sourceLabel).toContain("placeholder");
    expect(result.statusNote).toContain("custom Expo dev build");
  });
});
