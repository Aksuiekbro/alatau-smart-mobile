import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { TextInput, View, Pressable } from "react-native";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { mockHazardService } from "../../data/mock/services";
import type { HazardReport } from "../../domain/models/types";
import { useAppTheme } from "../../theme";

const hazardTypes: HazardReport["type"][] = [
  "blockedSidewalk",
  "brokenRamp",
  "puddles",
  "scootersBlockingPath",
  "constructionFence",
  "slipperySurface",
  "closedEntrance",
  "inaccessibleCurb",
];

export default function HazardReportScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const theme = useAppTheme("default");
  const [title, setTitle] = useState("Временное препятствие");
  const [description, setDescription] = useState("Описание барьера и его влияния на маршрут.");
  const [locationName, setLocationName] = useState("Аллея рядом с Quiet Cup");
  const [type, setType] = useState<HazardReport["type"]>("blockedSidewalk");
  const [submitted, setSubmitted] = useState(false);

  const submit = async () => {
    await mockHazardService.submitHazardReport({
      title,
      description,
      locationName,
      type,
      severity: "warning",
      coordinates: { latitude: 43.2383, longitude: 76.8891 },
    });
    await queryClient.invalidateQueries({ queryKey: ["hazards"] });
    setSubmitted(true);
  };

  return (
    <Screen>
      <SectionCard>
        <View style={{ gap: 12 }}>
          <AppText variant="display">Сообщить о препятствии</AppText>
          <AppText variant="body" color={theme.colors.textMuted}>
            Новые отчеты видны как «на модерации» и не публикуются как подтвержденный факт автоматически.
          </AppText>
          {submitted ? (
            <AppText variant="caption" color={theme.colors.success}>
              Отчет отправлен и ожидает проверки модератором.
            </AppText>
          ) : null}
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 12 }}>
          <TextInput
            accessibilityLabel="Заголовок отчета"
            value={title}
            onChangeText={setTitle}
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
          <TextInput
            accessibilityLabel="Описание препятствия"
            multiline
            numberOfLines={5}
            value={description}
            onChangeText={setDescription}
            style={{
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.md,
              minHeight: 140,
              paddingHorizontal: 16,
              paddingVertical: 14,
              textAlignVertical: "top",
              fontFamily: theme.fontFamilies.regular,
              color: theme.colors.text,
              backgroundColor: theme.colors.surfaceMuted,
            }}
          />
          <TextInput
            accessibilityLabel="Локация препятствия"
            value={locationName}
            onChangeText={setLocationName}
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
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {hazardTypes.map((hazardType) => (
              <Pressable
                key={hazardType}
                onPress={() => setType(hazardType)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderRadius: theme.radii.pill,
                  backgroundColor: type === hazardType ? theme.colors.primary : theme.colors.surfaceMuted,
                }}
              >
                <AppText variant="caption" color={type === hazardType ? theme.colors.surface : theme.colors.text}>
                  {hazardType}
                </AppText>
              </Pressable>
            ))}
          </View>
          <AppButton label="Отправить отчет" onPress={submit} />
          <AppButton label="Назад" variant="ghost" onPress={() => router.back()} />
        </View>
      </SectionCard>
    </Screen>
  );
}
