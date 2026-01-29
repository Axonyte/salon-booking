import api from './api';
import { saveAuthToken, clearAuth } from '../utils/storage';

export interface LoginResponse {
    access_token: string;
    user: {
        id: string;
        email: string;
        name: string;
        phone: string;
        userType: string;
        authProviders: string[];
    };
}

export const loginCustomer = async (email: string, password: string): Promise<LoginResponse> => {
    try {
        const response = await api.post<LoginResponse>('/auth/customer/login', {
            email,
            password,
        });

        const { access_token } = response.data;

        // Store token
        await saveAuthToken(access_token);

        return response.data;
    } catch (error) {
        console.error('Login error:', error);
        throw error;
    }
};

export const logout = async (): Promise<void> => {
    await clearAuth();
};

export const validateToken = async (): Promise<{ valid: boolean; user?: any }> => {
    try {
        const response = await api.get('/auth/validate');
        return response.data;
    } catch (error) {
        console.error('Token validation error:', error);
        return { valid: false };
    }
};

const authService = {
    loginCustomer,
    logout,
    validateToken,
};

export default authService;
