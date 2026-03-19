import { extractJsonObject, normalizeVisionDetections } from "../../src/data/adapters/vision-remote";

describe("vision remote helpers", () => {
  it("extracts JSON objects from markdown fenced responses", () => {
    const parsed = extractJsonObject<{ narrative: string; recommendedAction: string }>(
      '```json\n{"narrative":"Путь впереди свободен.","recommendedAction":"Продолжайте прямо."}\n```',
    );

    expect(parsed).toEqual({
      narrative: "Путь впереди свободен.",
      recommendedAction: "Продолжайте прямо.",
    });
  });

  it("normalizes common YOLO-style payloads into app detections", () => {
    const detections = normalizeVisionDetections({
      predictions: [
        {
          class_name: "traffic light",
          score: 0.91,
          x: 0.18,
          width: 0.12,
          height: 0.28,
        },
        {
          label: "person",
          confidence: 0.88,
          bbox: [0.55, 0.25, 0.8, 0.92],
        },
      ],
    });

    expect(detections).toEqual([
      expect.objectContaining({
        label: "светофор",
        direction: "left",
      }),
      expect.objectContaining({
        label: "человек",
        direction: "right",
      }),
    ]);
  });
});
