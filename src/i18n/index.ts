import * as Localization from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  ru: {
    translation: {
      common: {
        appName: "Alatau Smart",
        save: "Сохранить",
        cancel: "Отмена",
        continue: "Продолжить",
        back: "Назад",
        openRoute: "Открыть маршрут",
        calmRoute: "Спокойный маршрут",
        accessibleRoute: "Доступный маршрут",
        fastRoute: "Быстрый маршрут",
        panic: "Мне тревожно",
        safePoints: "Безопасные точки",
        support: "Помощь",
        hazards: "Опасности",
        verified: "Проверено",
      },
      onboarding: {
        title: "Настройте Alatau Smart под себя",
        subtitle: "Подберем маршруты, подсказки и безопасные точки под ваши потребности.",
        nameLabel: "Как к вам обращаться",
        needsTitle: "Что важно учитывать",
        preferencesTitle: "Как сделать интерфейс спокойнее",
        finish: "Начать пользоваться",
      },
      tabs: {
        home: "Главная",
        safePoints: "Точки",
        saved: "Маршруты",
        support: "Помощь",
      },
      home: {
        title: "Спокойная навигация по городу",
        subtitle: "Быстрый доступ к местам, маршрутам и поддержке.",
        searchPlaceholder: "тихое кафе с входом без ступеней",
        nearby: "Рядом с вами",
        alerts: "Контекст города",
        saved: "Сохраненные маршруты",
      },
      support: {
        title: "Поддержка и волонтеры",
        textFirst: "Текстовая помощь",
        lost: "Я потерялся",
        help: "Нужна помощь",
        calm: "Нужен спокойный маршрут",
      },
      emergency: {
        title: "Экстренный режим",
        subtitle: "Крупные действия, минимум визуальной нагрузки, ближайшая безопасная зона.",
      },
    },
  },
  en: {
    translation: {
      common: {
        appName: "Alatau Smart",
      },
    },
  },
};

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    compatibilityJSON: "v4",
    resources,
    lng: Localization.getLocales()[0]?.languageCode === "ru" ? "ru" : "ru",
    fallbackLng: "ru",
    interpolation: {
      escapeValue: false,
    },
  });
}

export default i18n;
