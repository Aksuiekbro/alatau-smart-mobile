import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { MapPreview } from "../../components/primitives/MapPreview";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { mockPlacesService, mockRoutingService } from "../../data/mock/services";
import type { RouteMode } from "../../domain/models/types";
import { useAppStore } from "../../store/use-app-store";
import { useAppTheme } from "../../theme";

export default function StepNavigationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; mode?: RouteMode }>();
  const theme = useAppTheme(params.mode === "calm" ? "calm" : "default");
  const setPanicMode = useAppStore((state) => state.setPanicMode);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [textOnly, setTextOnly] = useState(true);

  const { data: routePlan } = useQuery({
    queryKey: ["route", params.id, params.mode ?? "calm"],
    queryFn: () => mockRoutingService.getRoutePlan(params.id, params.mode ?? "calm"),
  });

  const { data: safePoints = [] } = useQuery({
    queryKey: ["safe-points"],
    queryFn: () => mockPlacesService.listSafePoints(),
  });

  if (!routePlan) {
    return (
      <Screen tone={params.mode === "calm" ? "calm" : "default"}>
        <AppText variant="body">Пошаговая навигация недоступна.</AppText>
      </Screen>
    );
  }

  const currentStep = routePlan.instructions[currentIndex];
  const nextSafePoint = safePoints.find((safePoint) =>
    routePlan.safePointIds.includes(currentStep.safePointId ?? safePoint.id),
  );

  const progress = useMemo(
    () => Math.round(((currentIndex + 1) / routePlan.instructions.length) * 100),
    [currentIndex, routePlan.instructions.length],
  );

  return (
    <Screen tone={params.mode === "calm" ? "calm" : "default"}>
      <SectionCard tone={params.mode === "calm" ? "calm" : "default"}>
        <View style={{ gap: 12 }}>
          <AppText variant="title" tone={params.mode === "calm" ? "calm" : "default"}>
            Один шаг за раз
          </AppText>
          <View
            accessibilityRole="progressbar"
            accessibilityValue={{ now: currentIndex + 1, min: 1, max: routePlan.instructions.length }}
            style={{
              height: 12,
              borderRadius: theme.radii.pill,
              backgroundColor: theme.colors.surfaceMuted,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                width: `${progress}%`,
                height: "100%",
                backgroundColor: theme.colors.primary,
              }}
            />
          </View>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Шаг {currentIndex + 1} из {routePlan.instructions.length}
          </AppText>
        </View>
      </SectionCard>

      <SectionCard tone={params.mode === "calm" ? "calm" : "default"}>
        <View style={{ gap: 14 }}>
          <AppText variant="display" tone={params.mode === "calm" ? "calm" : "default"}>
            {currentStep.shortText}
          </AppText>
          <AppText variant="body" tone={params.mode === "calm" ? "calm" : "default"} color={theme.colors.textMuted}>
            {currentStep.text}
          </AppText>
          {currentStep.warning ? (
            <AppText variant="caption" color={theme.colors.warning}>
              Внимание: {currentStep.warning}
            </AppText>
          ) : null}
          {nextSafePoint ? (
            <AppText variant="caption" color={theme.colors.textMuted}>
              Ближайшая точка спокойствия: {nextSafePoint.name}
            </AppText>
          ) : null}
        </View>
      </SectionCard>

      {!textOnly ? (
        <SectionCard tone={params.mode === "calm" ? "calm" : "default"}>
          <MapPreview
            tone={params.mode === "calm" ? "calm" : "default"}
            markers={routePlan.previewPolyline.map((coordinate, index) => ({
              id: `marker-${index}`,
              title: index === 0 ? "Цель" : `Шаг ${index}`,
              coordinate,
            }))}
            polyline={routePlan.previewPolyline}
          />
        </SectionCard>
      ) : null}

      <View style={{ gap: 10 }}>
        <AppButton label={paused ? "Возобновить" : "Пауза"} variant="secondary" onPress={() => setPaused((value) => !value)} />
        <AppButton label={textOnly ? "Показать мини-карту" : "Только текст"} variant="secondary" onPress={() => setTextOnly((value) => !value)} />
        <AppButton
          label={currentIndex === routePlan.instructions.length - 1 ? "Маршрут завершен" : "Следующий шаг"}
          onPress={() =>
            setCurrentIndex((value) => Math.min(value + 1, routePlan.instructions.length - 1))
          }
        />
        <AppButton label="Предыдущий шаг" variant="ghost" onPress={() => setCurrentIndex((value) => Math.max(value - 1, 0))} />
        <AppButton label="Мне тревожно" variant="danger" onPress={() => setPanicMode(true)} />
        <AppButton label="Нужна помощь" variant="ghost" onPress={() => router.push("/(tabs)/support")} />
      </View>
    </Screen>
  );
}
