import api from './api';

export const getSignedUrl = async (key: string): Promise<string> => {
    try {
        const response = await api.get(`/customer/storage/signed-url`, {
            params: { key }
        });
        return response.data.url;
    } catch (error) {
        console.error(`Error fetching signed URL for key ${key}:`, error);
        throw error;
    }
};

const storageService = {
    getSignedUrl,
};

export default storageService;
