import { Pressable, StyleSheet, View } from "react-native";
import { useAppTheme, type ScreenTone } from "../../theme";
import { AppText } from "./AppText";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  tone?: ScreenTone;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  disabled?: boolean;
}

export const AppButton = ({
  label,
  onPress,
  variant = "primary",
  tone = "default",
  fullWidth = true,
  accessibilityLabel,
  disabled,
}: AppButtonProps) => {
  const theme = useAppTheme(tone);

  const variantStyle =
    variant === "primary"
      ? { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
      : variant === "secondary"
        ? { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.primarySoft }
        : variant === "danger"
          ? { backgroundColor: theme.colors.danger, borderColor: theme.colors.danger }
          : { backgroundColor: "transparent", borderColor: theme.colors.border };

  const textColor =
    variant === "primary" || variant === "danger" ? theme.colors.surface : theme.colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          borderRadius: theme.radii.md,
          borderWidth: 1,
          opacity: disabled ? 0.5 : pressed ? 0.86 : 1,
          width: fullWidth ? "100%" : undefined,
        },
        variantStyle,
      ]}
    >
      <View>
        <AppText variant="label" tone={tone} color={textColor}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    paddingHorizontal: 18,
    paddingVertical: 14,
    justifyContent: "center",
    alignItems: "center",
  },
});
