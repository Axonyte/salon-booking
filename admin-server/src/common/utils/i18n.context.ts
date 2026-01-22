import { AsyncLocalStorage } from 'async_hooks';

export class I18nContext {
    private static storage = new AsyncLocalStorage<string>();

    static setLanguage(lang: string) {
        this.storage.enterWith(lang);
    }

    static getLanguage(): string {
        return this.storage.getStore() || 'en';
    }
}
