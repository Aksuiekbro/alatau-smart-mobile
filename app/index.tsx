import { Redirect } from "expo-router";
import { ActivityIndicator } from "react-native";
import { Screen } from "../src/components/primitives/Screen";
import { AppText } from "../src/components/primitives/AppText";
import { useAppStore } from "../src/store/use-app-store";

export default function IndexScreen() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const onboardingCompleted = useAppStore((state) => state.onboardingCompleted);

  if (!hasHydrated) {
    return (
      <Screen>
        <ActivityIndicator accessibilityLabel="Загрузка приложения" />
        <AppText variant="body">Подготавливаем спокойный интерфейс…</AppText>
      </Screen>
    );
  }

  return <Redirect href={onboardingCompleted ? "/(tabs)" : "/(onboarding)"} />;
}
