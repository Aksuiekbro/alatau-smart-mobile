import { usePathname } from "expo-router";
import { Pressable } from "react-native";
import { useAppStore } from "../store/use-app-store";
import { useAppTheme } from "../theme";
import { AppText } from "./primitives/AppText";

export const FloatingPanicButton = () => {
  const pathname = usePathname();
  const setPanicMode = useAppStore((state) => state.setPanicMode);
  const theme = useAppTheme("default");

  if (pathname.startsWith("/(onboarding)") || pathname === "/emergency") {
    return null;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Мне тревожно"
      onPress={() => setPanicMode(true)}
      style={({ pressed }) => ({
        position: "absolute",
        right: 18,
        bottom: 28,
        minHeight: 64,
        minWidth: 160,
        borderRadius: 24,
        backgroundColor: theme.colors.danger,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 18,
        opacity: pressed ? 0.84 : 1,
      })}
    >
      <AppText variant="label" color={theme.colors.surface}>
        Мне тревожно
      </AppText>
    </Pressable>
  );
};
