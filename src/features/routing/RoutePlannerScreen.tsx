import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { SafePointCard } from "../../components/cards/SafePointCard";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { MapPreview } from "../../components/primitives/MapPreview";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { services } from "../../data/service-registry";
import { defaultUserProfile } from "../../data/mock/seed";
import type { RouteMode } from "../../domain/models/types";
import { useAppStore } from "../../store/use-app-store";
import { useAppTheme } from "../../theme";
import { openExternalNavigation } from "../../utils/external-navigation";
import { formatDistance, formatEta } from "../../utils/format";

const routeModes: { key: RouteMode; label: string }[] = [
  { key: "accessible", label: "Доступный" },
  { key: "calm", label: "Спокойный" },
  { key: "fast", label: "Быстрый" },
];

export default function RoutePlannerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; mode?: RouteMode }>();
  const theme = useAppTheme("default");
  const profile = useAppStore((state) => state.userProfile) ?? defaultUserProfile;
  const setActivePlaceId = useAppStore((state) => state.setActivePlaceId);
  const saveRoute = useAppStore((state) => state.saveRoute);
  const [selectedMode, setSelectedMode] = useState<RouteMode>(params.mode ?? "calm");

  useEffect(() => {
    if (params.id) {
      setActivePlaceId(params.id);
    }
  }, [params.id, setActivePlaceId]);

  const { data: place } = useQuery({
    queryKey: ["place", params.id],
    queryFn: async () => (await services.places.getPlaceById(params.id)) ?? null,
  });

  const { data: routePlan } = useQuery({
    queryKey: ["route", params.id, selectedMode],
    queryFn: async () => (await services.routing.getRoutePlan(params.id, selectedMode)) ?? null,
  });

  const { data: safePoints = [] } = useQuery({
    queryKey: ["safe-points"],
    queryFn: () => services.places.listSafePoints(),
  });

  if (!place || !routePlan) {
    return (
      <Screen>
        <AppText variant="body">Маршрут недоступен.</AppText>
      </Screen>
    );
  }

  return (
    <Screen tone={selectedMode === "calm" ? "calm" : "default"}>
      <SectionCard tone={selectedMode === "calm" ? "calm" : "default"}>
        <View style={{ gap: 10 }}>
          <AppText variant="display" tone={selectedMode === "calm" ? "calm" : "default"}>
            {routePlan.title}
          </AppText>
          <AppText variant="body" tone={selectedMode === "calm" ? "calm" : "default"} color={theme.colors.textMuted}>
            {place.name} · {formatDistance(routePlan.distanceMeters)} · {formatEta(routePlan.etaMinutes)}
          </AppText>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {routeModes.map((mode) => (
              <Pressable
                key={mode.key}
                onPress={() => setSelectedMode(mode.key)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  borderRadius: theme.radii.pill,
                  backgroundColor:
                    selectedMode === mode.key ? theme.colors.primary : theme.colors.surfaceMuted,
                }}
              >
                <AppText variant="caption" color={selectedMode === mode.key ? theme.colors.surface : theme.colors.text}>
                  {mode.label}
                </AppText>
              </Pressable>
            ))}
          </View>
        </View>
      </SectionCard>

      <SectionCard tone={selectedMode === "calm" ? "calm" : "default"}>
        <View style={{ gap: 12 }}>
          <MapPreview
            tone={selectedMode === "calm" ? "calm" : "default"}
            markers={[
              { id: place.id, title: place.name, coordinate: place.coordinates },
              ...safePoints
                .filter((safePoint) => routePlan.safePointIds.includes(safePoint.id))
                .map((safePoint) => ({
                  id: safePoint.id,
                  title: safePoint.name,
                  coordinate: safePoint.coordinates,
                })),
            ]}
            polyline={routePlan.previewPolyline}
          />
          {routePlan.adjustments.map((adjustment) => (
            <AppText key={adjustment} variant="caption" color={theme.colors.textMuted}>
              • {adjustment}
            </AppText>
          ))}
          {routePlan.warnings.map((warning) => (
            <AppText key={warning} variant="caption" color={theme.colors.warning}>
              • {warning}
            </AppText>
          ))}
          <AppText variant="caption" color={theme.colors.textMuted}>
            Ваш профиль влияет на выбор маршрута: {profile.selectedTags.join(", ")}
          </AppText>
        </View>
      </SectionCard>

      <View style={{ gap: 12 }}>
        <AppText variant="heading">Безопасные точки по пути</AppText>
        {safePoints
          .filter((safePoint) => routePlan.safePointIds.includes(safePoint.id))
          .map((safePoint) => (
            <SafePointCard
              key={safePoint.id}
              safePoint={safePoint}
              onRoute={() => router.push("/(tabs)/safe-points")}
              onExternalNavigate={() =>
                openExternalNavigation({ coordinates: safePoint.coordinates, label: safePoint.name })
              }
            />
          ))}
      </View>

      <SectionCard tone={selectedMode === "calm" ? "calm" : "default"}>
        <View style={{ gap: 10 }}>
          <AppText variant="heading">Упростить навигацию</AppText>
          <AppText variant="body" color={theme.colors.textMuted}>
            Можно идти в режиме «один шаг за раз» без плотной карты и лишних элементов.
          </AppText>
          <AppButton label="Начать пошаговую навигацию" onPress={() => router.push(`/navigation/${place.id}?mode=${selectedMode}`)} />
          <AppButton
            label="Сохранить маршрут"
            variant="secondary"
            onPress={() =>
              saveRoute({
                id: `${place.id}-${selectedMode}`,
                label: `Дом -> ${place.name}`,
                destinationPlaceId: place.id,
                mode: selectedMode,
                accessibilityMode: profile.selectedTags,
                lastUsedAt: new Date().toISOString(),
              })
            }
          />
          <AppButton
            label="Открыть во внешней карте"
            variant="ghost"
            onPress={() => openExternalNavigation({ coordinates: place.coordinates, label: place.name })}
          />
        </View>
      </SectionCard>
    </Screen>
  );
}
