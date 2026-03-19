import { Text, type StyleProp, type TextProps, type TextStyle } from "react-native";
import { useAppTheme, type ScreenTone } from "../../theme";

type Variant = "display" | "title" | "heading" | "body" | "caption" | "label";

const variantStyles: Record<Variant, Omit<TextStyle, "color">> = {
  display: { fontSize: 30, lineHeight: 36, fontFamily: "AtkinsonBold" },
  title: { fontSize: 24, lineHeight: 30, fontFamily: "AtkinsonBold" },
  heading: { fontSize: 18, lineHeight: 24, fontFamily: "AtkinsonBold" },
  body: { fontSize: 16, lineHeight: 22, fontFamily: "AtkinsonRegular" },
  caption: { fontSize: 13, lineHeight: 18, fontFamily: "AtkinsonRegular" },
  label: { fontSize: 14, lineHeight: 18, fontFamily: "AtkinsonBold" },
};

interface AppTextProps extends TextProps {
  variant?: Variant;
  tone?: ScreenTone;
  color?: string;
  style?: StyleProp<TextStyle>;
}

export const AppText = ({
  variant = "body",
  tone = "default",
  color,
  style,
  children,
  ...rest
}: AppTextProps) => {
  const theme = useAppTheme(tone);

  return (
    <Text
      allowFontScaling
      maxFontSizeMultiplier={1.8}
      style={[variantStyles[variant], { color: color ?? theme.colors.text }, style]}
      {...rest}
    >
      {children}
    </Text>
  );
};
