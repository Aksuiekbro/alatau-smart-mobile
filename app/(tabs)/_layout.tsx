import { Tabs } from "expo-router";
import { useAppTheme } from "../../src/theme";

export default function TabsLayout() {
  const theme = useAppTheme("default");

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: 72,
          paddingTop: 8,
          paddingBottom: 12,
        },
        tabBarLabelStyle: {
          fontFamily: theme.fontFamilies.bold,
          fontSize: 12,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Главная" }} />
      <Tabs.Screen name="safe-points" options={{ title: "Точки" }} />
      <Tabs.Screen name="saved" options={{ title: "Маршруты" }} />
      <Tabs.Screen name="support" options={{ title: "Помощь" }} />
    </Tabs>
  );
}
