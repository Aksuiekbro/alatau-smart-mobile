import { useRouter } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import { SafePointCard } from "../../components/cards/SafePointCard";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { useAppStore } from "../../store/use-app-store";

export default function EmergencyScreen() {
  const router = useRouter();
  const activateEmergency = useAppStore((state) => state.activateEmergency);
  const clearEmergency = useAppStore((state) => state.clearEmergency);
  const emergencyState = useAppStore((state) => state.emergencyState);
  const safePoints = useAppStore((state) => state.safePoints);

  useEffect(() => {
    activateEmergency("earthquake");
  }, [activateEmergency]);

  const safePoint = safePoints.find((item) => item.id === emergencyState.nearestSafeZoneId) ?? safePoints[0];

  return (
    <Screen tone="emergency">
      <SectionCard tone="emergency">
        <View style={{ gap: 10 }}>
          <AppText variant="display" tone="emergency">
            Экстренный режим
          </AppText>
          <AppText variant="body" tone="emergency" color="#D1D6CF">
            Крупные действия, высокий контраст и только ближайшие шаги для эвакуации и помощи.
          </AppText>
        </View>
      </SectionCard>

      <SectionCard tone="emergency">
        <View style={{ gap: 12 }}>
          {emergencyState.instructions.map((instruction) => (
            <AppText key={instruction} variant="body" tone="emergency">
              • {instruction}
            </AppText>
          ))}
        </View>
      </SectionCard>

      {safePoint ? (
        <SafePointCard safePoint={safePoint} onRoute={() => router.push("/(tabs)/safe-points")} />
      ) : null}

      <View style={{ gap: 10 }}>
        <AppButton tone="emergency" label="Связаться с волонтером" onPress={() => router.push("/(tabs)/support")} />
        <AppButton tone="emergency" variant="secondary" label="Показать безопасную зону" onPress={() => router.push("/(tabs)/safe-points")} />
        <AppButton
          tone="emergency"
          variant="ghost"
          label="Закрыть экстренный режим"
          onPress={() => {
            clearEmergency();
            router.back();
          }}
        />
      </View>
    </Screen>
  );
}
