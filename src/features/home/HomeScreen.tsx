import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { AlertCard } from "../../components/cards/AlertCard";
import { SafePointCard } from "../../components/cards/SafePointCard";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { MapPreview } from "../../components/primitives/MapPreview";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { services } from "../../data/service-registry";
import { defaultUserProfile } from "../../data/mock/seed";
import { useAppStore } from "../../store/use-app-store";
import { useAppTheme } from "../../theme";

const searchExamples = [
  "quiet cafe with step-free entrance",
  "clinic with elevator",
  "calm route to pharmacy",
  "тихое кафе с входом без ступеней",
];

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const theme = useAppTheme("default");
  const userProfile = useAppStore((state) => state.userProfile) ?? defaultUserProfile;
  const savedRoutes = useAppStore((state) => state.savedRoutes);
  const setPanicMode = useAppStore((state) => state.setPanicMode);
  const [query, setQuery] = useState("quiet cafe with step-free entrance");

  const { data: safePoints = [] } = useQuery({
    queryKey: ["safe-points"],
    queryFn: () => services.places.listSafePoints(),
  });

  const { data: places = [] } = useQuery({
    queryKey: ["places"],
    queryFn: () => services.places.listPlaces(),
  });

  const { data: alerts = [] } = useQuery({
    queryKey: ["alerts"],
    queryFn: () => services.cityContext.listAlerts(),
  });

  const profileLabels = userProfile.selectedTags
    .map((tag) =>
      ({
        wheelchair: "Коляска",
        lowVision: "Слабовидение",
        hearingSupport: "Слух",
        sensoryFriendly: "Сенсорный комфорт",
        stroller: "Коляска",
        elderly: "Пожилой возраст",
        temporaryInjury: "Травма",
        anxietySupport: "Тревога",
      })[tag],
    )
    .slice(0, 3);

  return (
    <Screen>
      <SectionCard>
        <View style={{ gap: 10 }}>
          <AppText variant="display">{t("home.title")}</AppText>
          <AppText variant="body" color={theme.colors.textMuted}>
            {t("home.subtitle")}
          </AppText>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {profileLabels.map((label) => (
              <View
                key={label}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 8,
                  borderRadius: theme.radii.pill,
                  backgroundColor: theme.colors.primarySoft,
                }}
              >
                <AppText variant="caption" color={theme.colors.primary}>
                  {label}
                </AppText>
              </View>
            ))}
          </View>
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 12 }}>
          <AppText variant="heading">Поиск без перегрузки</AppText>
          <TextInput
            accessibilityLabel="Поиск места или маршрута"
            placeholder={t("home.searchPlaceholder")}
            placeholderTextColor={theme.colors.textMuted}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => router.push(`/search?q=${encodeURIComponent(query)}`)}
            style={{
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.md,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontFamily: theme.fontFamilies.regular,
              color: theme.colors.text,
              backgroundColor: theme.colors.surfaceMuted,
            }}
          />
          <AppButton label="Найти место" onPress={() => router.push(`/search?q=${encodeURIComponent(query)}`)} />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {searchExamples.map((example) => (
              <Pressable
                key={example}
                onPress={() => setQuery(example)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderRadius: theme.radii.pill,
                  backgroundColor: theme.colors.surfaceMuted,
                }}
              >
                <AppText variant="caption">{example}</AppText>
              </Pressable>
            ))}
          </View>
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 12 }}>
          <AppText variant="heading">Быстрые действия</AppText>
          <View style={{ gap: 10 }}>
            <AppButton label="Спокойная навигация" onPress={() => router.push("/route/green-pharmacy?mode=calm")} />
            <AppButton label="Помощь волонтера" variant="secondary" onPress={() => router.push("/(tabs)/support")} />
            <AppButton label="Vision Assist для незрячих" variant="secondary" onPress={() => router.push("/vision")} />
            <AppButton label="Настроить профиль снова" variant="ghost" onPress={() => router.push("/(onboarding)")} />
            <AppButton label="Экстренный режим" variant="danger" onPress={() => router.push("/emergency")} />
          </View>
        </View>
      </SectionCard>

      {places.length > 0 ? (
        <SectionCard>
          <View style={{ gap: 12 }}>
            <AppText variant="heading">Карта-превью и безопасные точки</AppText>
            <MapPreview
              markers={[
                {
                  id: places[0].id,
                  title: places[0].name,
                  coordinate: places[0].coordinates,
                },
                ...safePoints.slice(0, 2).map((safePoint) => ({
                  id: safePoint.id,
                  title: safePoint.name,
                  coordinate: safePoint.coordinates,
                })),
              ]}
            />
          </View>
        </SectionCard>
      ) : null}

      <SectionCard>
        <View style={{ gap: 12 }}>
          <AppText variant="heading">Главное сейчас</AppText>
          <AppButton label={t("common.panic")} variant="danger" onPress={() => setPanicMode(true)} />
          {savedRoutes.slice(0, 1).map((savedRoute) => (
            <Pressable key={savedRoute.id} onPress={() => router.push(`/route/${savedRoute.destinationPlaceId}?mode=${savedRoute.mode}`)}>
              <View
                style={{
                  borderRadius: theme.radii.md,
                  backgroundColor: theme.colors.surfaceMuted,
                  padding: theme.spacing.md,
                  gap: 6,
                }}
              >
                <AppText variant="label">{savedRoute.label}</AppText>
                <AppText variant="caption" color={theme.colors.textMuted}>
                  Сохраненный маршрут, готовый к быстрому открытию
                </AppText>
              </View>
            </Pressable>
          ))}
        </View>
      </SectionCard>

      <View style={{ gap: 12 }}>
        <AppText variant="heading">{t("home.nearby")}</AppText>
        {safePoints.slice(0, 2).map((safePoint) => (
          <SafePointCard key={safePoint.id} safePoint={safePoint} onRoute={() => router.push("/(tabs)/safe-points")} />
        ))}
      </View>

      <View style={{ gap: 12 }}>
        <AppText variant="heading">{t("home.alerts")}</AppText>
        {alerts.map((alert) => (
          <AlertCard key={alert.id} alert={alert} />
        ))}
      </View>
    </Screen>
  );
}
