import { useMemo } from "react";
import { useAppStore } from "../store/use-app-store";

export type ScreenTone = "default" | "calm" | "emergency";

const palettes = {
  default: {
    background: "#EFF2EA",
    surface: "#FCFCF9",
    surfaceMuted: "#E1E8E0",
    card: "#F7F8F2",
    border: "#C5CEC8",
    text: "#1D2A26",
    textMuted: "#51605A",
    primary: "#1F6C63",
    primarySoft: "#D8ECE8",
    accent: "#D9965B",
    warning: "#A24D2F",
    danger: "#8D2A2A",
    success: "#2F6A45",
  },
  calm: {
    background: "#EEF4F3",
    surface: "#FAFCFC",
    surfaceMuted: "#DDE9E7",
    card: "#F3F8F8",
    border: "#C3D2CF",
    text: "#17312D",
    textMuted: "#536664",
    primary: "#2B7A74",
    primarySoft: "#D8EEEB",
    accent: "#A58059",
    warning: "#8B5C2E",
    danger: "#8D2A2A",
    success: "#2F6A45",
  },
  emergency: {
    background: "#171816",
    surface: "#1F221F",
    surfaceMuted: "#292D29",
    card: "#232824",
    border: "#4E564F",
    text: "#F8F7F2",
    textMuted: "#D1D6CF",
    primary: "#F1C04B",
    primarySoft: "#49380F",
    accent: "#F18948",
    warning: "#F18948",
    danger: "#F35343",
    success: "#6FD7A2",
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radii = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
};

export const shadow = {
  shadowColor: "#0E1A16",
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
};

export const fontFamilies = {
  regular: "AtkinsonRegular",
  bold: "AtkinsonBold",
};

export const useAppTheme = (tone: ScreenTone = "default") => {
  const profile = useAppStore((state) => state.userProfile);
  const emergencyState = useAppStore((state) => state.emergencyState);

  return useMemo(() => {
    const resolvedTone =
      emergencyState.mode === "earthquake"
        ? "emergency"
        : tone === "default" && profile?.calmModeDefault
          ? "calm"
          : tone;

    return {
      colors: palettes[resolvedTone],
      spacing,
      radii,
      shadow,
      fontFamilies,
    };
  }, [emergencyState.mode, profile?.calmModeDefault, tone]);
};
