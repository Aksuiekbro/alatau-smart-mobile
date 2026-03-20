import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { View } from "react-native";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { MapPreview } from "../../components/primitives/MapPreview";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { StatusPill } from "../../components/primitives/StatusPill";
import { SafePointCard } from "../../components/cards/SafePointCard";
import { services } from "../../data/service-registry";
import type { Place } from "../../domain/models/types";
import { useAppStore } from "../../store/use-app-store";
import { useAppTheme } from "../../theme";
import { openExternalNavigation } from "../../utils/external-navigation";
import { formatDateLabel, formatTrustLabel, getTrustTone } from "../../utils/format";

const accessibilityRows = (place: Place) => [
  ["Вход без ступеней", place.accessibility.stepFreeEntrance ? "Да" : "Нет"],
  ["Лифт", place.accessibility.elevator ? "Есть" : "Нет"],
  ["Доступный туалет", place.accessibility.accessibleRestroom ? "Есть" : "Нет"],
  ["Покрытие", place.accessibility.surfaceQuality],
  ["Тихая зона", place.accessibility.quietZone ? "Есть" : "Нет"],
  ["Освещение", place.accessibility.lighting],
  ["Тактильная навигация", place.accessibility.tactileGuidance ? "Есть" : "Нет"],
  ["Звуковые сигналы", place.accessibility.audibleSignals ? "Есть" : "Нет"],
  ["Ширина двери", `${place.accessibility.doorwayWidthCm} см`],
  ["Людность", place.accessibility.crowdLevel],
];

export default function PlaceDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const theme = useAppTheme("default");
  const setActivePlaceId = useAppStore((state) => state.setActivePlaceId);

  const { data: place } = useQuery({
    queryKey: ["place", params.id],
    queryFn: async () => (await services.places.getPlaceById(params.id)) ?? null,
  });

  const { data: safePoints = [] } = useQuery({
    queryKey: ["safe-points"],
    queryFn: () => services.places.listSafePoints(),
  });

  const { data: hazards = [] } = useQuery({
    queryKey: ["hazards"],
    queryFn: () => services.hazards.listHazards(),
  });

  useEffect(() => {
    if (params.id) {
      setActivePlaceId(params.id);
    }
  }, [params.id, setActivePlaceId]);

  if (!place) {
    return (
      <Screen>
        <AppText variant="body">Место не найдено.</AppText>
      </Screen>
    );
  }

  const linkedSafePoints = safePoints.filter((safePoint) => place.safePointIds.includes(safePoint.id));
  const linkedHazards = hazards.filter((hazard) => place.nearbyHazardIds.includes(hazard.id));

  return (
    <Screen>
      <SectionCard>
        <View style={{ gap: 10 }}>
          <AppText variant="display">{place.name}</AppText>
          <AppText variant="body" color={theme.colors.textMuted}>
            {place.description}
          </AppText>
          <StatusPill label={formatTrustLabel(place.trustLabel)} status={getTrustTone(place.trustLabel)} />
          <AppText variant="caption" color={theme.colors.textMuted}>
            Обновлено {formatDateLabel(place.lastUpdated)} · {place.address}
          </AppText>
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 12 }}>
          <AppText variant="heading">Подход и вход</AppText>
          <MapPreview
            markers={[
              { id: place.id, title: place.name, coordinate: place.coordinates },
              ...linkedSafePoints.map((safePoint) => ({
                id: safePoint.id,
                title: safePoint.name,
                coordinate: safePoint.coordinates,
              })),
            ]}
          />
          <AppText variant="body">{place.entryGuidance}</AppText>
          <AppText variant="caption" color={theme.colors.textMuted}>
            Последние 20 метров: {place.last20MetersGuidance}
          </AppText>
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 12 }}>
          <AppText variant="heading">Структурированная доступность</AppText>
          {accessibilityRows(place).map(([label, value]) => (
            <View key={label} style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
              <AppText variant="body">{label}</AppText>
              <AppText variant="label" color={theme.colors.textMuted}>
                {value}
              </AppText>
            </View>
          ))}
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 12 }}>
          <AppText variant="heading">Опасности рядом и безопасные точки</AppText>
          {linkedHazards.map((hazard) => (
            <View
              key={hazard.id}
              style={{
                borderRadius: theme.radii.md,
                backgroundColor: theme.colors.surfaceMuted,
                padding: theme.spacing.md,
                gap: 6,
              }}
            >
              <AppText variant="label">{hazard.title}</AppText>
              <AppText variant="caption" color={theme.colors.textMuted}>
                {hazard.description}
              </AppText>
            </View>
          ))}
          {linkedSafePoints.map((safePoint) => (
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
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 10 }}>
          <AppText variant="heading">Действия</AppText>
          <AppButton label="Открыть спокойный маршрут" onPress={() => router.push(`/route/${place.id}?mode=calm`)} />
          <AppButton label="Открыть доступный маршрут" variant="secondary" onPress={() => router.push(`/route/${place.id}?mode=accessible`)} />
          <AppButton
            label="Открыть во внешней карте"
            variant="ghost"
            onPress={() => openExternalNavigation({ coordinates: place.coordinates, label: place.name })}
          />
          <AppButton label="Помощь волонтера" variant="ghost" onPress={() => router.push("/(tabs)/support")} />
        </View>
      </SectionCard>
    </Screen>
  );
}
