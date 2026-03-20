import { appEnv } from "../../config/env";
import { buildLocalSupportReply } from "../../domain/logic/support-ai";
import type { SupportAssistantReply, UserProfile } from "../../domain/models/types";

const systemPrompt =
  "Ты эмпатичный ассистент психологической первой помощи в городском приложении доступности. " +
  "Отвечай только по-русски. Тон спокойный, теплый, без канцелярита. " +
  "Сначала кратко признай чувство пользователя, затем дай один конкретный следующий шаг. " +
  "Если уместно, предложи мягкое дыхание или grounding. Не ставь диагнозы, не обещай лечение, не перегружай инструкциями. " +
  "Держи ответ в пределах 3 коротких абзацев.";

export const getAiSupportReply = async (
  message: string,
  profile?: UserProfile | null,
): Promise<SupportAssistantReply> => {
  const fallback = buildLocalSupportReply(message, profile);

  if (!appEnv.alemApiKey) {
    return {
      ...fallback,
      statusNote: "AlemLLM API key не настроен, используется локальная поддержка.",
    };
  }

  const response = await fetch(appEnv.alemApiUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${appEnv.alemApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: appEnv.alemModel,
      temperature: 0.35,
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: JSON.stringify(
            {
              userMessage: message,
              userContext: {
                name: profile?.name,
                selectedTags: profile?.selectedTags ?? [],
                reducedMotion: profile?.reducedMotion ?? false,
                highContrast: profile?.highContrast ?? false,
              },
              responseStyle: {
                maxParagraphs: 3,
                maxSentencesPerParagraph: 2,
              },
            },
            null,
            2,
          ),
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`AlemLLM request failed: ${response.status}`);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content?.trim();

  if (!content) {
    return fallback;
  }

  return {
    message: content,
    sourceLabel: "AlemLLM support",
  };
};
