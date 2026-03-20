import type { SupportAssistantReply, UserProfile } from "../models/types";

const normalize = (value: string) => value.trim().toLowerCase();

const buildGreeting = (profile?: UserProfile | null) => {
  if (profile?.name?.trim()) {
    return `${profile.name.trim()}, я рядом.`;
  }

  return "Я рядом.";
};

const mentions = (text: string, patterns: string[]) => patterns.some((pattern) => text.includes(pattern));

export const buildLocalSupportReply = (
  message: string,
  profile?: UserProfile | null,
): SupportAssistantReply => {
  const text = normalize(message);
  const greeting = buildGreeting(profile);

  if (
    mentions(text, [
      "вдох",
      "выдох",
      "дыш",
      "breath",
      "panic",
      "паник",
      "тревог",
      "страш",
      "не могу успоко",
    ])
  ) {
    return {
      message:
        `${greeting} Сейчас не нужно решать все сразу. ` +
        `Давайте сделаем один мягкий цикл: вдох на 4 секунды, короткая пауза на 2, затем длинный выдох на 6. ` +
        `Повторите это три раза и напишите мне, где напряжение сейчас сильнее: в груди, в горле или в животе.`,
      sourceLabel: "Local calm guidance",
    };
  }

  if (mentions(text, ["потерял", "потерялась", "lost", "не понимаю где", "не знаю где"])) {
    return {
      message:
        `${greeting} Сначала вернем ощущение опоры. ` +
        `Остановитесь, найдите взглядом или рукой один устойчивый ориентир рядом и назовите мне три вещи: что перед вами, что слева и есть ли безопасное место, где можно постоять 30 секунд. ` +
        `После этого я помогу сформулировать следующий спокойный шаг.`,
      sourceLabel: "Local calm guidance",
    };
  }

  if (mentions(text, ["плачу", "cry", "сложно", "накрывает", "очень тяжело", "перегруз"])) {
    return {
      message:
        `${greeting} Вам правда сейчас тяжело, и это не нужно обесценивать. ` +
        `Попробуйте опереться стопами в пол и медленно назвать пять предметов вокруг, потом четыре звука, которые вы слышите. ` +
        `Когда будете готовы, напишите мне одной фразой, что сейчас нужно больше: успокоиться, сориентироваться или позвать человека.`,
      sourceLabel: "Local calm guidance",
    };
  }

  return {
    message:
      `${greeting} Давайте сузим задачу до одного безопасного шага. ` +
      `Опишите коротко, что сейчас важнее: успокоить дыхание, снизить тревогу, найти спокойное место или связаться с волонтером. ` +
      `Я отвечу коротко и без перегрузки.`,
    sourceLabel: "Local calm guidance",
  };
};
