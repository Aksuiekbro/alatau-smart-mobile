import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { View, Pressable } from "react-native";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { mockVisionService } from "../../data/mock/services";
import type { VisionScene } from "../../domain/models/types";
import { useAppTheme } from "../../theme";

export default function VisionAssistScreen() {
  const theme = useAppTheme("default");
  const [selectedScene, setSelectedScene] = useState<VisionScene["id"]>("crosswalk-scene");
  const [narrative, setNarrative] = useState("");
  const [recommendedAction, setRecommendedAction] = useState("");
  const [objects, setObjects] = useState<string[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const { data: scenes = [] } = useQuery({
    queryKey: ["vision-scenes"],
    queryFn: () => mockVisionService.listScenes(),
  });

  const runDemo = async () => {
    const result = await mockVisionService.scanScene(selectedScene);

    if (!result) {
      return;
    }

    setNarrative(result.narrative);
    setRecommendedAction(result.recommendedAction);
    setObjects(
      result.detectedObjects.map(
        (detectedObject) =>
          `${detectedObject.label} · ${Math.round(detectedObject.confidence * 100)}% · ${detectedObject.direction} · ${detectedObject.distanceText}`,
      ),
    );
  };

  const speak = async () => {
    if (!narrative) {
      return;
    }

    setIsSpeaking(true);
    await mockVisionService.speakNarrative(`${narrative} ${recommendedAction}`);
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
          <AppText variant="heading">Сцена для демо</AppText>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {scenes.map((scene) => (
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
            .filter((scene) => scene.id === selectedScene)
            .map((scene) => (
              <AppText key={scene.id} variant="body" color={theme.colors.textMuted}>
                {scene.description} · Подсказка кадра: {scene.imageHint}
              </AppText>
            ))}
          <AppButton label="Запустить YOLO + LLM анализ" onPress={runDemo} />
          <AppButton label={isSpeaking ? "Озвучивается…" : "Озвучить TTS"} variant="secondary" onPress={speak} disabled={!narrative || isSpeaking} />
        </View>
      </SectionCard>

      {narrative ? (
        <SectionCard>
          <View style={{ gap: 12 }}>
            <AppText variant="heading">Результат анализа</AppText>
            {objects.map((item: string) => (
              <AppText key={item} variant="caption" color={theme.colors.textMuted}>
                • {item}
              </AppText>
            ))}
            <AppText variant="body">{narrative}</AppText>
            <AppText variant="label" color={theme.colors.primary}>
              Следующее действие: {recommendedAction}
            </AppText>
          </View>
        </SectionCard>
      ) : null}
    </Screen>
  );
}
