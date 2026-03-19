import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { View, Pressable, Image } from "react-native";
import { appEnv } from "../../config/env";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { services } from "../../data/service-registry";
import type { DetectedObject, VisionCaptureInput, VisionScanResult, VisionScene } from "../../domain/models/types";
import { useAppTheme } from "../../theme";

export default function VisionAssistScreen() {
  const theme = useAppTheme("default");
  const [selectedScene, setSelectedScene] = useState<VisionScene["id"]>("crosswalk-scene");
  const [narrative, setNarrative] = useState("");
  const [recommendedAction, setRecommendedAction] = useState("");
  const [objects, setObjects] = useState<string[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [sourceLabel, setSourceLabel] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [capturedPreviewUri, setCapturedPreviewUri] = useState("");

  const { data: scenes = [] } = useQuery({
    queryKey: ["vision-scenes"],
    queryFn: () => services.vision.listScenes(),
  });

  const applyResult = (result: VisionScanResult) => {
    setNarrative(result.narrative);
    setRecommendedAction(result.recommendedAction);
    setSourceLabel(result.sourceLabel ?? "");
    setStatusNote(result.statusNote ?? "");
    setObjects(
      result.detectedObjects.map(
        (detectedObject: DetectedObject) =>
          `${detectedObject.label} · ${Math.round(detectedObject.confidence * 100)}% · ${detectedObject.direction} · ${detectedObject.distanceText}`,
      ),
    );
  };

  const resetResult = (message?: string) => {
    setErrorMessage(message ?? "");
    setNarrative("");
    setRecommendedAction("");
    setObjects([]);
    setSourceLabel("");
    setStatusNote("");
  };

  const runDemo = async () => {
    resetResult();
    setCapturedPreviewUri("");
    setIsAnalyzing(true);

    try {
      const result = await services.vision.scanScene(selectedScene);

      if (!result) {
        resetResult("Сцена не найдена.");
        return;
      }

      applyResult(result);
    } catch (error) {
      resetResult(error instanceof Error ? error.message : "Не удалось завершить анализ сцены.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const analyzeCapture = async (input: VisionCaptureInput) => {
    resetResult();
    setCapturedPreviewUri(input.uri);
    setIsAnalyzing(true);

    try {
      const result = await services.vision.analyzeCapture(input);
      applyResult(result);
      await services.vision.speakNarrative(`${result.narrative} ${result.recommendedAction}`);
    } catch (error) {
      resetResult(error instanceof Error ? error.message : "Не удалось проанализировать живой кадр.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const openCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      resetResult("Доступ к камере не предоставлен.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.5,
      base64: true,
    });

    if (result.canceled || result.assets.length === 0) {
      return;
    }

    const asset = result.assets[0];

    await analyzeCapture({
      uri: asset.uri,
      base64: asset.base64 ?? undefined,
      mimeType: asset.mimeType ?? "image/jpeg",
      width: asset.width,
      height: asset.height,
    });
  };

  const speak = async () => {
    if (!narrative) {
      return;
    }

    setIsSpeaking(true);
    await services.vision.speakNarrative(`${narrative} ${recommendedAction}`);
    setIsSpeaking(false);
  };

  return (
    <Screen>
      <SectionCard>
        <View style={{ gap: 10 }}>
          <AppText variant="display">Vision Assist</AppText>
          <AppText variant="body" color={theme.colors.textMuted}>
            Демо-конвейер для незрячих пользователей: YOLO обнаруживает объекты, LLM формирует спокойное описание сцены, TTS озвучивает следующий безопасный шаг.
          </AppText>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Режим vision: {services.visionMode} · detect: {appEnv.visionDetectionMode} · narrate: {appEnv.visionNarrationMode}
          </AppText>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Native runtime: {appEnv.onDeviceVisionRuntime} · model: {appEnv.onDeviceModelId} · dev build: {appEnv.devBuildEnabled ? "on" : "off"}
          </AppText>
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 12 }}>
          <AppText variant="heading">Архитектура конвейера</AppText>
          <AppText variant="caption" color={theme.colors.textMuted}>
            1. YOLO adapter: детекция объектов и препятствий
          </AppText>
          <AppText variant="caption" color={theme.colors.textMuted}>
            2. LLM summarizer: краткое контекстное описание и рекомендация
          </AppText>
          <AppText variant="caption" color={theme.colors.textMuted}>
            3. TTS output: русская озвучка следующего действия
          </AppText>
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 12 }}>
          <AppText variant="heading">Быстрая помощь через камеру</AppText>
          <AppText variant="body" color={theme.colors.textMuted}>
            Откройте камеру, чтобы YOLO определил объекты, AlemLLM описал сцену, а TTS сразу озвучил безопасное действие.
          </AppText>
          <AppButton
            label={isAnalyzing ? "Камера анализирует…" : "Мне нужна помощь: открыть камеру"}
            onPress={openCamera}
            disabled={isAnalyzing}
          />
          <AppText variant="caption" color={theme.colors.textMuted}>
            Для живой камеры нужен remote YOLO, backend proxy или on-device YOLO через custom dev build. Без этого описание останется демонстрационным или локальным.
          </AppText>
          {capturedPreviewUri ? (
            <Image
              source={{ uri: capturedPreviewUri }}
              accessibilityLabel="Последний кадр, отправленный на анализ"
              style={{
                width: "100%",
                height: 180,
                borderRadius: theme.radii.lg,
                backgroundColor: theme.colors.surfaceMuted,
              }}
              resizeMode="cover"
            />
          ) : null}
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 12 }}>
          <AppText variant="heading">Сцена для демо</AppText>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {scenes.map((scene: VisionScene) => (
              <Pressable
                key={scene.id}
                onPress={() => setSelectedScene(scene.id)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  borderRadius: theme.radii.pill,
                  backgroundColor:
                    selectedScene === scene.id ? theme.colors.primary : theme.colors.surfaceMuted,
                }}
              >
                <AppText variant="caption" color={selectedScene === scene.id ? theme.colors.surface : theme.colors.text}>
                  {scene.name}
                </AppText>
              </Pressable>
            ))}
          </View>
          {scenes
            .filter((scene: VisionScene) => scene.id === selectedScene)
            .map((scene: VisionScene) => (
              <View key={scene.id} style={{ gap: 6 }}>
                <AppText variant="body" color={theme.colors.textMuted}>
                  {scene.description} · Подсказка кадра: {scene.imageHint}
                </AppText>
                {scene.imageUrl ? (
                  <AppText variant="caption" color={theme.colors.textMuted}>
                    Demo image URL configured for remote YOLO
                  </AppText>
                ) : null}
              </View>
            ))}
          <AppButton label={isAnalyzing ? "Анализируется…" : "Запустить YOLO + LLM анализ"} onPress={runDemo} disabled={isAnalyzing} />
          <AppButton
            label={isSpeaking ? "Озвучивается…" : "Озвучить TTS ещё раз"}
            variant="secondary"
            onPress={speak}
            disabled={!narrative || isSpeaking}
          />
          {errorMessage ? (
            <AppText variant="caption" color={theme.colors.danger}>
              {errorMessage}
            </AppText>
          ) : null}
        </View>
      </SectionCard>

      {narrative ? (
        <SectionCard>
          <View style={{ gap: 12 }}>
            <AppText variant="heading">Результат анализа</AppText>
            {sourceLabel ? (
              <AppText variant="caption" color={theme.colors.textMuted}>
                Источник: {sourceLabel}
              </AppText>
            ) : null}
            {objects.map((item: string) => (
              <AppText key={item} variant="caption" color={theme.colors.textMuted}>
                • {item}
              </AppText>
            ))}
            <AppText variant="body">{narrative}</AppText>
            <AppText variant="label" color={theme.colors.primary}>
              Следующее действие: {recommendedAction}
            </AppText>
            {statusNote ? (
              <AppText variant="caption" color={theme.colors.textMuted}>
                {statusNote}
              </AppText>
            ) : null}
          </View>
        </SectionCard>
      ) : null}
    </Screen>
  );
}
