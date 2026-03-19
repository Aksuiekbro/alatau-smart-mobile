import { useRouter } from "expo-router";
import { startTransition, useMemo, useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { useTranslation } from "react-i18next";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { defaultUserProfile } from "../../data/mock/seed";
import type { AccessibilityTag, UserProfile } from "../../domain/models/types";
import { useAppStore } from "../../store/use-app-store";
import { useAppTheme } from "../../theme";

const needOptions: { key: AccessibilityTag; label: string }[] = [
  { key: "wheelchair", label: "Коляска" },
  { key: "lowVision", label: "Слабовидение" },
  { key: "hearingSupport", label: "Поддержка слуха" },
  { key: "sensoryFriendly", label: "Сенсорный комфорт" },
  { key: "stroller", label: "Коляска для ребенка" },
  { key: "elderly", label: "Пожилой возраст" },
  { key: "temporaryInjury", label: "Временная травма" },
  { key: "anxietySupport", label: "Тревога / паника" },
];

const Chip = ({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) => {
  const theme = useAppTheme("default");

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: active }}
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: theme.radii.pill,
        backgroundColor: active ? theme.colors.primary : theme.colors.surfaceMuted,
      }}
    >
      <AppText variant="caption" color={active ? theme.colors.surface : theme.colors.text}>
        {label}
      </AppText>
    </Pressable>
  );
};

export default function OnboardingScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const theme = useAppTheme("default");
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [selectedTags, setSelectedTags] = useState<AccessibilityTag[]>(defaultUserProfile.selectedTags);
  const [calmModeDefault, setCalmModeDefault] = useState(defaultUserProfile.calmModeDefault);
  const [highContrast, setHighContrast] = useState(defaultUserProfile.highContrast);
  const [reducedMotion, setReducedMotion] = useState(defaultUserProfile.reducedMotion);
  const [hazardSensitivity, setHazardSensitivity] = useState<UserProfile["hazardSensitivity"]>("high");
  const [preferredInstructionStyle, setPreferredInstructionStyle] =
    useState<UserProfile["preferredInstructionStyle"]>("simple");

  const canFinish = useMemo(() => selectedTags.length > 0, [selectedTags.length]);

  const toggleTag = (tag: AccessibilityTag) => {
    setSelectedTags((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag],
    );
  };

  const finish = () => {
    if (!canFinish) {
      return;
    }

    startTransition(() => {
      completeOnboarding({
        language: "ru",
        name: name.trim() || undefined,
        selectedTags,
        calmModeDefault,
        hazardSensitivity,
        preferredInstructionStyle,
        reducedMotion,
        highContrast,
      });
      router.replace("/(tabs)");
    });
  };

  return (
    <Screen>
      <View style={{ gap: theme.spacing.md }}>
        <AppText variant="display">{t("onboarding.title")}</AppText>
        <AppText variant="body" color={theme.colors.textMuted}>
          {t("onboarding.subtitle")}
        </AppText>
      </View>

      {step === 0 ? (
        <SectionCard>
          <View style={{ gap: theme.spacing.md }}>
            <AppText variant="heading">{t("onboarding.nameLabel")}</AppText>
            <TextInput
              accessibilityLabel={t("onboarding.nameLabel")}
              placeholder="Например, Айгерим"
              placeholderTextColor={theme.colors.textMuted}
              value={name}
              onChangeText={setName}
              style={{
                borderWidth: 1,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.md,
                paddingHorizontal: 16,
                paddingVertical: 14,
                fontFamily: theme.fontFamilies.regular,
                color: theme.colors.text,
                backgroundColor: theme.colors.surfaceMuted,
              }}
            />

            <AppText variant="heading">{t("onboarding.needsTitle")}</AppText>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {needOptions.map((option) => (
                <Chip
                  key={option.key}
                  label={option.label}
                  active={selectedTags.includes(option.key)}
                  onPress={() => toggleTag(option.key)}
                />
              ))}
            </View>
          </View>
        </SectionCard>
      ) : (
        <SectionCard>
          <View style={{ gap: theme.spacing.md }}>
            <AppText variant="heading">{t("onboarding.preferencesTitle")}</AppText>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              <Chip label="Спокойный режим по умолчанию" active={calmModeDefault} onPress={() => setCalmModeDefault((value) => !value)} />
              <Chip label="Высокий контраст" active={highContrast} onPress={() => setHighContrast((value) => !value)} />
              <Chip label="Сниженная анимация" active={reducedMotion} onPress={() => setReducedMotion((value) => !value)} />
            </View>

            <View style={{ gap: 10 }}>
              <AppText variant="label">Чувствительность к препятствиям</AppText>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                {(["low", "medium", "high"] as const).map((value) => (
                  <Chip
                    key={value}
                    label={value === "low" ? "Низкая" : value === "medium" ? "Средняя" : "Высокая"}
                    active={hazardSensitivity === value}
                    onPress={() => setHazardSensitivity(value)}
                  />
                ))}
              </View>
            </View>

            <View style={{ gap: 10 }}>
              <AppText variant="label">Как показывать инструкции</AppText>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                {(["simple", "map", "textOnly"] as const).map((value) => (
                  <Chip
                    key={value}
                    label={value === "simple" ? "Просто" : value === "map" ? "С мини-картой" : "Только текст"}
                    active={preferredInstructionStyle === value}
                    onPress={() => setPreferredInstructionStyle(value)}
                  />
                ))}
              </View>
            </View>
          </View>
        </SectionCard>
      )}

      <View style={{ gap: 12 }}>
        {step === 0 ? (
          <AppButton label="Продолжить" onPress={() => setStep(1)} />
        ) : (
          <>
            <AppButton label={t("onboarding.finish")} onPress={finish} disabled={!canFinish} />
            <AppButton label="Назад" variant="ghost" onPress={() => setStep(0)} />
          </>
        )}
      </View>
    </Screen>
  );
}
