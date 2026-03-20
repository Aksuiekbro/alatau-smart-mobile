import * as Speech from "expo-speech";
import { appEnv } from "../../config/env";
import type { DetectedObject, VisionCaptureInput, VisionScanResult, VisionScene } from "../../domain/models/types";
import type { VisionService } from "../../domain/services/contracts";
import { onDeviceObjectDetector } from "./vision-on-device";
import { seedVisionScanResults, seedVisionScenes } from "../mock/seed";

type JsonRecord = Record<string, unknown>;
type VisionContext = Pick<VisionScene, "id" | "name" | "description" | "imageHint" | "imageUrl">;

const labelTranslations: Record<string, string> = {
  person: "человек",
  pedestrian: "пешеход",
  wheelchair: "инвалидная коляска",
  stroller: "коляска",
  car: "машина",
  bus: "автобус",
  truck: "грузовик",
  motorcycle: "мотоцикл",
  bicycle: "велосипед",
  bench: "скамья",
  chair: "стул",
  dog: "собака",
  cat: "кошка",
  stop: "знак стоп",
  "stop sign": "знак стоп",
  "traffic light": "светофор",
  door: "дверь",
  entrance: "вход",
  scooter: "скутер",
  construction: "строительная преграда",
  barrier: "ограждение",
  fence: "ограждение",
  cone: "дорожный конус",
  stairs: "ступени",
  ramp: "пандус",
};

const obstacleKeywords = ["машина", "автобус", "грузовик", "скутер", "ограждение", "конус", "ступени"];

const asRecord = (value: unknown): JsonRecord | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as JsonRecord) : undefined;

const readNumber = (value: unknown) => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return undefined;
};

const readString = (value: unknown) => (typeof value === "string" ? value : undefined);

const readLabel = (value: unknown) => {
  const rawLabel = readString(value)?.trim();

  if (!rawLabel) {
    return undefined;
  }

  return labelTranslations[rawLabel.toLowerCase()] ?? rawLabel;
};

const getArrayCandidate = (payload: unknown) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  const record = asRecord(payload);

  if (!record) {
    return [];
  }

  const candidates = [
    record.detections,
    record.predictions,
    record.results,
    record.objects,
    record.items,
    asRecord(record.data)?.detections,
    asRecord(record.data)?.predictions,
  ];

  return candidates.find(Array.isArray) ?? [];
};

const normalizeGeometry = (input: JsonRecord) => {
  const boxArray = Array.isArray(input.bbox) ? input.bbox : undefined;
  const boxRecord = asRecord(input.bbox);
  const x = readNumber(input.x ?? input.cx ?? input.centerX ?? input.center_x);
  const width = readNumber(input.width ?? input.w);
  const height = readNumber(input.height ?? input.h);

  if (x !== undefined && width !== undefined && height !== undefined) {
    return {
      centerX: x >= 0 && x <= 1 ? x : undefined,
      area: width >= 0 && width <= 1 && height >= 0 && height <= 1 ? width * height : undefined,
    };
  }

  if (boxArray?.length === 4) {
    const [x1Raw, y1Raw, x2Raw, y2Raw] = boxArray;
    const x1 = readNumber(x1Raw);
    const y1 = readNumber(y1Raw);
    const x2 = readNumber(x2Raw);
    const y2 = readNumber(y2Raw);

    if (x1 !== undefined && y1 !== undefined && x2 !== undefined && y2 !== undefined) {
      const boxWidth = x2 - x1;
      const boxHeight = y2 - y1;

      return {
        centerX: x1 >= 0 && x2 <= 1 ? (x1 + x2) / 2 : undefined,
        area: x1 >= 0 && x2 <= 1 && y1 >= 0 && y2 <= 1 ? boxWidth * boxHeight : undefined,
      };
    }
  }

  if (boxRecord) {
    const x1 = readNumber(boxRecord.x1 ?? boxRecord.left);
    const y1 = readNumber(boxRecord.y1 ?? boxRecord.top);
    const x2 = readNumber(boxRecord.x2 ?? boxRecord.right);
    const y2 = readNumber(boxRecord.y2 ?? boxRecord.bottom);

    if (x1 !== undefined && y1 !== undefined && x2 !== undefined && y2 !== undefined) {
      return {
        centerX: x1 >= 0 && x2 <= 1 ? (x1 + x2) / 2 : undefined,
        area: x1 >= 0 && x2 <= 1 && y1 >= 0 && y2 <= 1 ? (x2 - x1) * (y2 - y1) : undefined,
      };
    }
  }

  return { centerX: undefined, area: undefined };
};

const getDirectionFromCenter = (centerX?: number): DetectedObject["direction"] => {
  if (centerX === undefined) {
    return "center";
  }

  if (centerX < 0.35) {
    return "left";
  }

  if (centerX > 0.65) {
    return "right";
  }

  return "center";
};

const getDistanceText = (area?: number) => {
  if (area === undefined) {
    return "дистанция уточняется";
  }

  if (area > 0.22) {
    return "совсем рядом";
  }

  if (area > 0.08) {
    return "рядом";
  }

  if (area > 0.03) {
    return "в нескольких метрах";
  }

  return "дальше впереди";
};

const normalizeDetection = (input: unknown, index: number): DetectedObject | undefined => {
  const record = asRecord(input);

  if (!record) {
    return undefined;
  }

  const label = readLabel(record.label ?? record.class_name ?? record.class ?? record.name);
  const confidence = readNumber(record.confidence ?? record.score ?? record.probability) ?? 0.5;

  if (!label) {
    return undefined;
  }

  const geometry = normalizeGeometry(record);

  return {
    id: `remote-detection-${index + 1}`,
    label,
    confidence: Math.max(0, Math.min(1, confidence)),
    direction: getDirectionFromCenter(geometry.centerX),
    distanceText: getDistanceText(geometry.area),
  };
};

export const normalizeVisionDetections = (payload: unknown) =>
  getArrayCandidate(payload)
    .map((item, index) => normalizeDetection(item, index))
    .filter((item): item is DetectedObject => Boolean(item))
    .slice(0, 8);

export const extractJsonObject = <T>(content: string) => {
  const cleaned = content.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "");

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start === -1 || end === -1 || end <= start) {
      return undefined;
    }

    try {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    } catch {
      return undefined;
    }
  }
};

const listObjectsForPrompt = (objects: DetectedObject[]) =>
  objects.map((object) => `${object.label}; confidence=${Math.round(object.confidence * 100)}%; direction=${object.direction}; distance=${object.distanceText}`);

const buildLocalGuidance = (scene: VisionContext, objects: DetectedObject[], fallback?: VisionScanResult) => {
  if (fallback) {
    return {
      narrative: fallback.narrative,
      recommendedAction: fallback.recommendedAction,
    };
  }

  if (objects.length === 0) {
    return {
      narrative: `Сцена ${scene.name.toLowerCase()} пока не распознана уверенно. Двигайтесь медленно и держите телефон направленным вперед.`,
      recommendedAction: "Остановитесь на секунду и повторите сканирование.",
    };
  }

  const objectSummary = objects
    .slice(0, 3)
    .map((object) => `${object.label} ${object.direction === "center" ? "по центру" : object.direction === "left" ? "слева" : "справа"}`)
    .join(", ");

  const hasObstacleAhead = objects.some(
    (object) => object.direction === "center" && obstacleKeywords.some((keyword) => object.label.toLowerCase().includes(keyword)),
  );

  return {
    narrative: `Перед вами ${objectSummary}. Описание построено по локальному шаблону, поэтому перед движением сверяйтесь с обстановкой.`,
    recommendedAction: hasObstacleAhead
      ? "Замедлитесь и сместитесь в сторону более свободного прохода."
      : "Продолжайте спокойно вперед, удерживая телефон направленным по ходу движения.",
  };
};

const parseAlemGuidance = (content: string, fallback: ReturnType<typeof buildLocalGuidance>) => {
  const parsed = extractJsonObject<{ narrative?: string; recommendedAction?: string }>(content);

  if (parsed?.narrative && parsed?.recommendedAction) {
    return {
      narrative: parsed.narrative.trim(),
      recommendedAction: parsed.recommendedAction.trim(),
    };
  }

  const lines = content
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return {
    narrative: lines[0] ?? fallback.narrative,
    recommendedAction: lines[1] ?? fallback.recommendedAction,
  };
};

const createCapturedSceneContext = (capture: VisionCaptureInput): VisionContext => ({
  id: "live-camera",
  name: "Живой кадр помощи",
  description: "Пользователь открыл камеру, чтобы понять, что находится перед ним.",
  imageHint: "live camera frame for blind assistance",
  imageUrl: capture.uri,
});

const buildImageDataUri = (capture: VisionCaptureInput) => {
  if (!capture.base64) {
    return undefined;
  }

  return `data:${capture.mimeType ?? "image/jpeg"};base64,${capture.base64}`;
};

const summarizeWithAlem = async (
  scene: VisionContext,
  objects: DetectedObject[],
  fallback?: VisionScanResult,
  capture?: VisionCaptureInput,
) => {
  if (!appEnv.alemApiKey) {
    return undefined;
  }

  const fallbackGuidance = buildLocalGuidance(scene, objects, fallback);
  const imageUrl = (capture ? buildImageDataUri(capture) : undefined) ?? scene.imageUrl;
  const directImagePrompt =
    "Ты ассистент безопасной навигации для незрячих и слабовидящих пользователей. Посмотри на изображение, говори спокойно, коротко и только по-русски. Верни только JSON с ключами narrative и recommendedAction. Не выдумывай детали, которых не видно.";
  const objectPrompt =
    "Ты ассистент безопасной навигации для незрячих и слабовидящих пользователей. Говори спокойно, коротко и только по-русски. Не выдумывай объекты, которых нет во входных данных. Верни только JSON с ключами narrative и recommendedAction.";
  const response = await fetch(appEnv.alemApiUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${appEnv.alemApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: appEnv.alemModel,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: appEnv.visionDirectImageToLlm && imageUrl ? directImagePrompt : objectPrompt,
        },
        appEnv.visionDirectImageToLlm && imageUrl
          ? {
              role: "user",
              content: [
                {
                  type: "text",
                  text: JSON.stringify(
                    {
                      sceneName: scene.name,
                      sceneDescription: scene.description,
                      imageHint: scene.imageHint,
                      responseStyle: {
                        narrativeMaxSentences: 2,
                        recommendedActionMaxWords: 12,
                      },
                    },
                    null,
                    2,
                  ),
                },
                {
                  type: "image_url",
                  image_url: {
                    url: imageUrl,
                  },
                },
              ],
            }
          : {
              role: "user",
              content: JSON.stringify(
                {
                  sceneName: scene.name,
                  sceneDescription: scene.description,
                  imageHint: scene.imageHint,
                  detectedObjects: listObjectsForPrompt(objects),
                  responseStyle: {
                    narrativeMaxSentences: 2,
                    recommendedActionMaxWords: 12,
                  },
                },
                null,
                2,
              ),
            },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`AlemLLM request failed: ${response.status}`);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content;

  if (!content) {
    return fallbackGuidance;
  }

  return parseAlemGuidance(content, fallbackGuidance);
};

const fetchYoloDetections = async (scene: VisionContext, capture?: VisionCaptureInput) => {
  if (!appEnv.yoloApiUrl || (!scene.imageUrl && !capture?.base64)) {
    return [];
  }

  const imageDataUri = capture ? buildImageDataUri(capture) : undefined;

  const response = await fetch(appEnv.yoloApiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(appEnv.yoloApiKey ? { Authorization: `Bearer ${appEnv.yoloApiKey}` } : {}),
    },
    body: JSON.stringify({
      sceneId: scene.id,
      imageUrl: scene.imageUrl,
      image_url: scene.imageUrl,
      imageUri: capture?.uri,
      image_uri: capture?.uri,
      imageBase64: capture?.base64,
      image_base64: capture?.base64,
      imageDataUri,
      image_data_uri: imageDataUri,
      mimeType: capture?.mimeType,
      width: capture?.width,
      height: capture?.height,
      hint: scene.imageHint,
      maxDetections: 8,
    }),
  });

  if (!response.ok) {
    throw new Error(`YOLO request failed: ${response.status}`);
  }

  return normalizeVisionDetections(await response.json());
};

const scanWithProxy = async (scene: VisionContext, fallback?: VisionScanResult, capture?: VisionCaptureInput) => {
  const baseUrl = appEnv.visionProxyUrl || appEnv.backendBaseUrl;

  if (!baseUrl) {
    throw new Error("Vision proxy URL is not configured.");
  }

  const endpoint = baseUrl.endsWith("/vision/analyze") ? baseUrl : `${baseUrl.replace(/\/$/, "")}/vision/analyze`;
  const imageDataUri = capture ? buildImageDataUri(capture) : undefined;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sceneId: scene.id,
      sceneName: scene.name,
      imageUrl: scene.imageUrl,
      imageHint: scene.imageHint,
      imageUri: capture?.uri,
      imageBase64: capture?.base64,
      imageDataUri,
      mimeType: capture?.mimeType,
      width: capture?.width,
      height: capture?.height,
    }),
  });

  if (!response.ok) {
    throw new Error(`Vision proxy request failed: ${response.status}`);
  }

  const payload = (await response.json()) as Partial<VisionScanResult> & {
    detections?: unknown;
  };

  return {
    sceneId: scene.id,
    detectedObjects:
      Array.isArray(payload.detectedObjects) && payload.detectedObjects.length > 0
        ? payload.detectedObjects
        : normalizeVisionDetections(payload.detections).length > 0
          ? normalizeVisionDetections(payload.detections)
          : fallback?.detectedObjects ?? [],
    narrative: payload.narrative ?? fallback?.narrative ?? "Описание сцены пока недоступно.",
    recommendedAction: payload.recommendedAction ?? fallback?.recommendedAction ?? "Остановитесь и повторите сканирование.",
    sourceLabel: payload.sourceLabel ?? "Vision proxy",
    statusNote: payload.statusNote,
  } satisfies VisionScanResult;
};

const analyzeVisionContext = async (scene: VisionContext, fallback?: VisionScanResult, capture?: VisionCaptureInput) => {
  if (appEnv.visionNarrationMode === "backend-proxy") {
    return scanWithProxy(scene, fallback, capture);
  }

  const statusNotes: string[] = [];
  const sourceParts: string[] = [];
  let detectedObjects = fallback?.detectedObjects ?? [];

  if (appEnv.visionDetectionMode === "on-device-yolo") {
    const detectionResult = capture
      ? await onDeviceObjectDetector.detectCapture(capture)
      : await onDeviceObjectDetector.detectScene(scene as VisionScene, fallback);

    if (detectionResult.detectedObjects.length > 0) {
      detectedObjects = detectionResult.detectedObjects;
    }

    sourceParts.push(detectionResult.sourceLabel);

    if (detectionResult.statusNote) {
      statusNotes.push(detectionResult.statusNote);
    }
  } else if (appEnv.visionDetectionMode === "remote-yolo") {
    if (appEnv.yoloApiUrl && (scene.imageUrl || capture?.base64)) {
      try {
        const remoteDetections = await fetchYoloDetections(scene, capture);

        if (remoteDetections.length > 0) {
          detectedObjects = remoteDetections;
          sourceParts.push("YOLO endpoint");
        } else if (fallback) {
          statusNotes.push("YOLO не вернул уверенных объектов, показаны демо-объекты.");
        } else {
          statusNotes.push("YOLO не вернул уверенных объектов.");
        }
      } catch (error) {
        statusNotes.push(error instanceof Error ? error.message : "YOLO endpoint недоступен.");
      }
    } else if (fallback) {
      statusNotes.push("YOLO endpoint не настроен, используются демо-объекты.");
    } else {
      statusNotes.push("YOLO endpoint не настроен для живой камеры.");
    }
  } else if (fallback) {
    statusNotes.push("Используются демо-объекты.");
  } else {
    statusNotes.push("Для живой камеры включите remote YOLO или on-device YOLO.");
  }

  if (sourceParts.length === 0 && fallback) {
    sourceParts.push("Demo detections");
  }

  const fallbackGuidance = buildLocalGuidance(scene, detectedObjects, fallback);
  let narrative = fallbackGuidance.narrative;
  let recommendedAction = fallbackGuidance.recommendedAction;

  if (appEnv.visionNarrationMode === "alem-direct" && appEnv.alemApiKey) {
    try {
      const alemGuidance = await summarizeWithAlem(scene, detectedObjects, fallback, capture);

      if (alemGuidance) {
        narrative = alemGuidance.narrative;
        recommendedAction = alemGuidance.recommendedAction;
        sourceParts.push(appEnv.visionDirectImageToLlm ? `${appEnv.alemModel} vision` : "AlemLLM");
      }
    } catch (error) {
      statusNotes.push(error instanceof Error ? error.message : "AlemLLM недоступен.");
    }
  } else if (appEnv.visionNarrationMode === "alem-direct") {
    statusNotes.push("AlemLLM API key не настроен, используется локальное описание.");
  }

  if (!sourceParts.includes("AlemLLM")) {
    sourceParts.push("Local guidance");
  }

  return {
    sceneId: scene.id,
    detectedObjects,
    narrative,
    recommendedAction,
    sourceLabel: sourceParts.join(" + "),
    statusNote: statusNotes.length > 0 ? statusNotes.join(" ") : undefined,
  } satisfies VisionScanResult;
};

export const remoteVisionService: VisionService = {
  async listScenes() {
    return seedVisionScenes;
  },
  async scanScene(sceneId) {
    const scene = seedVisionScenes.find((item) => item.id === sceneId);

    if (!scene) {
      return undefined;
    }

    const fallback = seedVisionScanResults[sceneId];
    return analyzeVisionContext(scene, fallback);
  },
  async analyzeCapture(input) {
    return analyzeVisionContext(createCapturedSceneContext(input), undefined, input);
  },
  async speakNarrative(text) {
    await Speech.speak(text, {
      language: "ru-RU",
      rate: 0.95,
    });
  },
};
