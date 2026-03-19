import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useAppTheme, type ScreenTone } from "../../theme";

interface SectionCardProps {
  children: React.ReactNode;
  tone?: ScreenTone;
  style?: StyleProp<ViewStyle>;
}

export const SectionCard = ({ children, tone = "default", style }: SectionCardProps) => {
  const theme = useAppTheme(tone);

  return (
    <View
      style={[
        styles.card,
        theme.shadow,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.lg,
          gap: theme.spacing.md,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
});
