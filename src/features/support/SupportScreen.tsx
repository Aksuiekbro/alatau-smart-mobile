import { useRouter } from "expo-router";
import { useState } from "react";
import { View, TextInput } from "react-native";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { mockSupportService } from "../../data/mock/services";
import { useAppTheme } from "../../theme";

export default function SupportScreen() {
  const router = useRouter();
  const theme = useAppTheme("default");
  const [message, setMessage] = useState("Мне нужен спокойный маршрут и текстовая поддержка.");
  const [statusMessage, setStatusMessage] = useState("");

  const sendSupport = async (channel: "text" | "call" | "video" | "assistive") => {
    const request = await mockSupportService.requestSupport(channel, message);
    setStatusMessage(`Запрос отправлен (${request.channel}). Статус: ${request.status}.`);
  };

  return (
    <Screen>
      <SectionCard>
        <View style={{ gap: 10 }}>
          <AppText variant="display">Поддержка и волонтеры</AppText>
          <AppText variant="body" color={theme.colors.textMuted}>
            Текстовая помощь, быстрые команды и ассистивные сценарии без перегрузки интерфейса.
          </AppText>
          <TextInput
            accessibilityLabel="Сообщение для поддержки"
            multiline
            numberOfLines={4}
            value={message}
            onChangeText={setMessage}
            placeholder="Опишите, что нужно"
            placeholderTextColor={theme.colors.textMuted}
            style={{
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.md,
              minHeight: 120,
              paddingHorizontal: 16,
              paddingVertical: 14,
              textAlignVertical: "top",
              fontFamily: theme.fontFamilies.regular,
              color: theme.colors.text,
              backgroundColor: theme.colors.surfaceMuted,
            }}
          />
          {statusMessage ? (
            <AppText variant="caption" color={theme.colors.success}>
              {statusMessage}
            </AppText>
          ) : null}
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 10 }}>
          <AppText variant="heading">Быстрые команды</AppText>
          <AppButton label="Я потерялся" onPress={() => setMessage("Я потерялся, помогите определить ближайшую безопасную точку.")} />
          <AppButton label="Help" variant="secondary" onPress={() => setMessage("Нужна срочная помощь и сопровождение.")} />
          <AppButton label="Need calm route" variant="secondary" onPress={() => setMessage("Нужен спокойный маршрут с безопасными точками.")} />
          <AppButton label="Отправить текстовую поддержку" variant="ghost" onPress={() => sendSupport("text")} />
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 10 }}>
          <AppText variant="heading">Ассистивные каналы</AppText>
          <AppButton label="Видео-поддержка (заглушка)" variant="secondary" onPress={() => sendSupport("video")} />
          <AppButton label="Sign language center (заглушка)" variant="secondary" onPress={() => sendSupport("video")} />
          <AppButton label="Be my eyes style assist (заглушка)" variant="secondary" onPress={() => sendSupport("assistive")} />
          <AppButton label="Vision Assist: YOLO + LLM + TTS" onPress={() => router.push("/vision")} />
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 10 }}>
          <AppText variant="heading">Дополнительно</AppText>
          <AppButton label="Сообщить о препятствии" variant="secondary" onPress={() => router.push("/hazard/report")} />
          <AppButton label="Экстренный режим" variant="danger" onPress={() => router.push("/emergency")} />
        </View>
      </SectionCard>

      <View style={{ gap: 8 }}>
        <AppText variant="caption" color={theme.colors.textMuted}>
          Для демонстрации и операционной проверки
        </AppText>
        <AppButton label="Ops / модерация" variant="ghost" onPress={() => router.push("/ops")} />
      </View>
    </Screen>
  );
}
