import { View } from "react-native";
import { useAppTheme, type ScreenTone } from "../../theme";
import { AppText } from "./AppText";

interface StatusPillProps {
  label: string;
  status?: "success" | "warning" | "info";
  tone?: ScreenTone;
}

export const StatusPill = ({ label, status = "info", tone = "default" }: StatusPillProps) => {
  const theme = useAppTheme(tone);

  const backgroundColor =
    status === "success"
      ? theme.colors.primarySoft
      : status === "warning"
        ? tone === "emergency"
          ? "#5B391E"
          : "#F4E4CF"
        : theme.colors.surfaceMuted;

  const textColor =
    status === "success"
      ? theme.colors.success
      : status === "warning"
        ? theme.colors.warning
        : theme.colors.textMuted;

  return (
    <View
      accessibilityRole="text"
      style={{
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: theme.radii.pill,
        backgroundColor,
      }}
    >
      <AppText variant="caption" tone={tone} color={textColor}>
        {label}
      </AppText>
    </View>
  );
};
