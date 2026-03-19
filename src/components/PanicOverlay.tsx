import { useRouter } from "expo-router";
import { Modal, Pressable, View } from "react-native";
import { useAppStore } from "../store/use-app-store";
import { useAppTheme } from "../theme";
import { SafePointCard } from "./cards/SafePointCard";
import { AppButton } from "./primitives/AppButton";
import { AppText } from "./primitives/AppText";
import { SectionCard } from "./primitives/SectionCard";

export const PanicOverlay = () => {
  const router = useRouter();
  const panicModeActive = useAppStore((state) => state.panicModeActive);
  const setPanicMode = useAppStore((state) => state.setPanicMode);
  const activePlaceId = useAppStore((state) => state.activePlaceId);
  const safePoints = useAppStore((state) => state.safePoints);
  const emergencyState = useAppStore((state) => state.emergencyState);
  const theme = useAppTheme("calm");

  const safePoint =
    safePoints.find((item) => item.id === emergencyState.nearestSafeZoneId) ??
    [...safePoints].sort((left, right) => left.distanceMeters - right.distanceMeters)[0];

  if (!panicModeActive) {
    return null;
  }

  return (
    <Modal animationType="fade" transparent visible>
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(14, 24, 20, 0.68)",
          justifyContent: "center",
          padding: theme.spacing.lg,
        }}
      >
        <SectionCard tone="calm" style={{ gap: theme.spacing.lg }}>
          <View style={{ gap: 8 }}>
            <AppText tone="calm" variant="title">
              Спокойный режим
            </AppText>
            <AppText tone="calm" variant="body" color={theme.colors.textMuted}>
              Только ближайшие действия: безопасная точка, помощь и короткие подсказки.
            </AppText>
          </View>

          {safePoint ? (
            <SafePointCard
              safePoint={safePoint}
              onRoute={() => {
                setPanicMode(false);
                router.push("/(tabs)/safe-points");
              }}
            />
          ) : null}

          <View style={{ gap: 10 }}>
            <AppButton
              tone="calm"
              label="Я потерялся"
              onPress={() => {
                setPanicMode(false);
                router.push("/(tabs)/support");
              }}
            />
            <AppButton
              tone="calm"
              variant="secondary"
              label="Нужен спокойный маршрут"
              onPress={() => {
                setPanicMode(false);
                if (activePlaceId) {
                  router.push(`/route/${activePlaceId}?mode=calm`);
                  return;
                }
                router.push("/(tabs)");
              }}
            />
            <AppButton
              tone="calm"
              variant="secondary"
              label="Текстовая помощь"
              onPress={() => {
                setPanicMode(false);
                router.push("/(tabs)/support");
              }}
            />
          </View>

          <Pressable accessibilityRole="button" onPress={() => setPanicMode(false)}>
            <AppText tone="calm" variant="caption" color={theme.colors.textMuted}>
              Закрыть спокойный режим
            </AppText>
          </Pressable>
        </SectionCard>
      </View>
    </Modal>
  );
};
