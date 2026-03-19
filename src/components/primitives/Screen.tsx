import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme, type ScreenTone } from "../../theme";

interface ScreenProps extends Pick<ScrollViewProps, "keyboardShouldPersistTaps"> {
  children: React.ReactNode;
  tone?: ScreenTone;
  scroll?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}

export const Screen = ({
  children,
  tone = "default",
  scroll = true,
  contentContainerStyle,
  style,
  keyboardShouldPersistTaps = "handled",
}: ScreenProps) => {
  const theme = useAppTheme(tone);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }, style]} edges={["top", "left", "right"]}>
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps={keyboardShouldPersistTaps}
          contentContainerStyle={[
            styles.content,
            { padding: theme.spacing.lg, gap: theme.spacing.lg },
            contentContainerStyle,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, { padding: theme.spacing.lg }, contentContainerStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
});
