import api from './api';
import { getAuthToken } from '../utils/storage';
import { Platform } from 'react-native';

export const getSignedUrl = async (key: string): Promise<{ url: string }> => {
    try {
        const response = await api.get<{ url: string }>('/storage/signed-url', {
            params: { key }
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching signed URL:', error);
        throw error;
    }
};

export const uploadFile = async (uri: string, subPath: string): Promise<{ imageKey: string, url: string }> => {
    try {
        const token = await getAuthToken();
        const formData = new FormData();

        // Extract filename and determine type
        const filename = uri.split('/').pop() || 'upload.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        if (Platform.OS === 'web') {
            // On web, we need to fetch the blob from the URI
            const response = await fetch(uri);
            const blob = await response.blob();
            formData.append('file', blob, filename);
        } else {
            // @ts-ignore
            formData.append('file', {
                uri,
                name: filename,
                type,
            });
        }
        formData.append('subPath', subPath);

        const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3004';
        const response = await fetch(`${API_URL}/storage/upload`, {
            method: 'POST',
            body: formData,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
                // Note: Do NOT set Content-Type here, let fetch handle the boundary
            },
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Upload failed: ${response.status} ${errorText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error uploading file:', error);
        throw error;
    }
};

const storageService = {
    getSignedUrl,
    uploadFile,
};

export default storageService;
