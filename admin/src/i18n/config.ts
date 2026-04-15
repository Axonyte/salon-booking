import ar from "./messages/ar";
import en from "./messages/en";

export const supportedLanguages = ["en", "ar"] as const;
export type Language = (typeof supportedLanguages)[number];

export interface TranslationMessages {
  [key: string]: string | TranslationMessages;
}
export type TranslationValue = string | TranslationMessages;

export const defaultLanguage: Language = "en";

export const messages: Record<Language, TranslationMessages> = {
  en,
  ar,
};

export const isSupportedLanguage = (value: string): value is Language =>
  supportedLanguages.includes(value as Language);
