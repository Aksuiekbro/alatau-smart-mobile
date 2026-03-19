import { Stack } from "expo-router";
import { AppProviders } from "../src/providers/AppProviders";
import { FloatingPanicButton } from "../src/components/FloatingPanicButton";
import { PanicOverlay } from "../src/components/PanicOverlay";
import { useAppStore } from "../src/store/use-app-store";

const RootNavigator = () => {
  const reducedMotion = useAppStore((state) => state.userProfile?.reducedMotion ?? true);

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: reducedMotion ? "none" : "fade",
        }}
      />
      <PanicOverlay />
      <FloatingPanicButton />
    </>
  );
};

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
