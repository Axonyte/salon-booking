import AsyncStorage from '@react-native-async-storage/async-storage';

interface IStorageKeys {
    LANGUAGE: string;
    AUTH_TOKEN: string;
}

const STORAGE_KEYS: IStorageKeys = {
    LANGUAGE: 'user_language',
    AUTH_TOKEN: 'auth_token',
};

export const saveLanguage = async (language: string): Promise<void> => {
    try {
        await AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, language);
    } catch (error) {
        console.error('Error saving language:', error);
    }
};

export const getLanguage = async (): Promise<string> => {
    try {
        const language = await AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE);
        return language || 'en';
    } catch (error) {
        console.error('Error getting language:', error);
        return 'en';
    }
};

export const saveAuthToken = async (token: string): Promise<void> => {
    try {
        await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    } catch (error) {
        console.error('Error saving auth token:', error);
    }
};

export const getAuthToken = async (): Promise<string | null> => {
    try {
        return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
        console.error('Error getting auth token:', error);
        return null;
    }
};



export const clearAuth = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
        console.error('Error clearing auth:', error);
    }
};

const storage = {
    saveLanguage,
    getLanguage,
    saveAuthToken,
    getAuthToken,
    clearAuth,
};

export default storage;
