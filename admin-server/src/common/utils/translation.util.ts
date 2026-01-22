import { TRANSLATIONS } from '../constants/translations';
import { I18nContext } from './i18n.context';

export const getTranslation = (
    path: string,
    params: Record<string, any> = {},
    lang: string = I18nContext.getLanguage(),
) => {
    const keys = path.split('.');
    let translation: any = TRANSLATIONS;

    for (const key of keys) {
        if (translation[key]) {
            translation = translation[key];
        } else {
            return path; // Return key if path not found
        }
    }

    let message = translation[lang] || translation['en'] || path;

    // Replace placeholders
    Object.keys(params).forEach((key) => {
        message = message.replace(new RegExp(`\\{${key}\\}`, 'g'), params[key]);
    });

    return message;
};

