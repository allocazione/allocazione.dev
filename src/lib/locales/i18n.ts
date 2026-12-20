import { addMessages, getLocaleFromNavigator, init, locale } from "svelte-i18n";

import englishMessages from "./data/en.json";

addMessages("en", englishMessages);
init({ fallbackLocale: "en", initialLocale: "en" });

const translationLoaders = {
  it: () => import("./data/it.json"),
  de: () => import("./data/de.json"),
  es: () => import("./data/es.json"),
};

type TranslatedLanguage = keyof typeof translationLoaders;
type Language = "en" | TranslatedLanguage;

const loadedLanguages = new Set<Language>(["en"]);
let latestLanguageRequest = 0;

export async function selectLocale(language: Language) {
  const request = ++latestLanguageRequest;

  try {
    if (language !== "en" && !loadedLanguages.has(language)) {
      const { default: messages } = await translationLoaders[language]();
      if (request !== latestLanguageRequest) return;

      addMessages(language, messages);
      loadedLanguages.add(language);
    }

    locale.set(language);
    document.documentElement.lang = language;
    document.cookie = `locale=${language}; max-age=31536000; path=/; samesite=lax`;
  } catch (error) {
    console.error(`Could not load the ${language} translations:`, error);
  }
}

export function restoreLocale() {
  const savedLanguage = document.cookie.match(/(?:^|;\s*)locale=([a-z]{2})(?:;|$)/)?.[1];
  const preferredLanguage = (savedLanguage || getLocaleFromNavigator())
    ?.toLowerCase()
    .split("-")[0];

  if (preferredLanguage && Object.hasOwn(translationLoaders, preferredLanguage)) {
    return selectLocale(preferredLanguage as TranslatedLanguage);
  }
}
