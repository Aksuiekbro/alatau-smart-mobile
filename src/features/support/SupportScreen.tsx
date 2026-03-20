import { useRouter } from "expo-router";
import { useState } from "react";
import { View, TextInput } from "react-native";
import { AppButton } from "../../components/primitives/AppButton";
import { AppText } from "../../components/primitives/AppText";
import { Screen } from "../../components/primitives/Screen";
import { SectionCard } from "../../components/primitives/SectionCard";
import { services } from "../../data/service-registry";
import { useAppTheme } from "../../theme";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  sourceLabel?: string;
  statusNote?: string;
}

export default function SupportScreen() {
  const router = useRouter();
  const theme = useAppTheme("default");
  const [message, setMessage] = useState("Мне тревожно. Сделай вдох на 4 секунды более эмпатично.");
  const [statusMessage, setStatusMessage] = useState("");
  const [isGeneratingReply, setIsGeneratingReply] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "assistant-intro",
      role: "assistant",
      text:
        "Я могу ответить спокойно и коротко, если нужна психологическая поддержка без перегрузки. " +
        "Например: «мне тревожно», «сделай дыхание более эмпатично» или «помоги чуть успокоиться прямо сейчас».",
      sourceLabel: "Support assistant",
    },
  ]);

  const sendSupport = async (channel: "text" | "call" | "video" | "assistive") => {
    const request = await services.support.requestSupport(channel, message);
    setStatusMessage(`Запрос отправлен (${request.channel}). Статус: ${request.status}.`);
  };

  const askAiSupport = async () => {
    const trimmed = message.trim();

    if (!trimmed) {
      return;
    }

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    setChatMessages((current) => [...current, userMessage]);
    setIsGeneratingReply(true);
    setStatusMessage("");

    try {
      const reply = await services.support.getAiSupportReply(trimmed);

      setChatMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: reply.message,
          sourceLabel: reply.sourceLabel,
          statusNote: reply.statusNote,
        },
      ]);
    } catch (error) {
      setChatMessages((current) => [
        ...current,
        {
          id: `assistant-error-${Date.now()}`,
          role: "assistant",
          text: "Сейчас AI-ответ недоступен. Я все равно могу помочь отправить сообщение волонтеру или включить экстренный режим.",
          sourceLabel: "Support assistant",
          statusNote: error instanceof Error ? error.message : "AI support is unavailable.",
        },
      ]);
    } finally {
      setIsGeneratingReply(false);
    }
  };

  return (
    <Screen>
      <SectionCard>
        <View style={{ gap: 10 }}>
          <AppText variant="display">Поддержка и волонтеры</AppText>
          <AppText variant="body" color={theme.colors.textMuted}>
            Текстовая помощь, эмпатичный AI-ответ и ассистивные сценарии без перегрузки интерфейса.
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
          <View style={{ gap: 8 }}>
            <AppButton
              label={isGeneratingReply ? "AI отвечает…" : "Получить спокойный AI-ответ"}
              onPress={askAiSupport}
              disabled={isGeneratingReply}
            />
            <AppButton label="Отправить текстовую поддержку" variant="ghost" onPress={() => sendSupport("text")} />
          </View>
          {statusMessage ? (
            <AppText variant="caption" color={theme.colors.success}>
              {statusMessage}
            </AppText>
          ) : null}
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 10 }}>
          <AppText variant="heading">AI-поддержка</AppText>
          {chatMessages.map((chatMessage) => (
            <View
              key={chatMessage.id}
              style={{
                alignSelf: chatMessage.role === "user" ? "flex-end" : "stretch",
                borderRadius: theme.radii.lg,
                paddingHorizontal: 14,
                paddingVertical: 12,
                backgroundColor:
                  chatMessage.role === "user" ? theme.colors.primarySoft : theme.colors.surfaceMuted,
                gap: 6,
              }}
            >
              <AppText variant="body">{chatMessage.text}</AppText>
              {chatMessage.sourceLabel ? (
                <AppText variant="caption" color={theme.colors.textMuted}>
                  {chatMessage.sourceLabel}
                </AppText>
              ) : null}
              {chatMessage.statusNote ? (
                <AppText variant="caption" color={theme.colors.textMuted}>
                  {chatMessage.statusNote}
                </AppText>
              ) : null}
            </View>
          ))}
        </View>
      </SectionCard>

      <SectionCard>
        <View style={{ gap: 10 }}>
          <AppText variant="heading">Быстрые команды</AppText>
          <AppButton label="Я потерялся" onPress={() => setMessage("Я потерялся, помогите определить ближайшую безопасную точку.")} />
          <AppButton label="Help" variant="secondary" onPress={() => setMessage("Нужна срочная помощь и сопровождение.")} />
          <AppButton label="Need calm route" variant="secondary" onPress={() => setMessage("Нужен спокойный маршрут с безопасными точками.")} />
          <AppButton
            label="Сделай дыхание эмпатичнее"
            variant="secondary"
            onPress={() => setMessage("Сделай вдох на 4 секунды более эмпатично, мне тревожно прямо сейчас.")}
          />
          <AppButton
            label="Помоги успокоиться за минуту"
            variant="ghost"
            onPress={() => setMessage("Мне тревожно и шумно. Помоги мягко успокоиться за одну минуту.")}
          />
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
