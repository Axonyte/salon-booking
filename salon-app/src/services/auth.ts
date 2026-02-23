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

export const loginBarber = async (email: string, password: string): Promise<LoginResponse> => {
    try {
        const response = await api.post<LoginResponse>('/auth/barber/login', {
            email,
            password,
        });

        const { access_token } = response.data;

        // Store token
        await saveAuthToken(access_token);

        return response.data;
    } catch (error) {
        console.error('Barber login error:', error);
        throw error;
    }
};

export const registerCustomer = async (data: any): Promise<LoginResponse> => {
    try {
        const response = await api.post<LoginResponse>('/auth/customer/register', data);
        const { access_token } = response.data;

        if (access_token) {
            await saveAuthToken(access_token);
        }

        return response.data;
    } catch (error) {
        console.error('Customer registration error:', error);
        throw error;
    }
};

export const registerBarber = async (data: any): Promise<LoginResponse> => {
    try {
        const response = await api.post<LoginResponse>('/auth/barber/register', data);
        const { access_token } = response.data;

        if (access_token) {
            await saveAuthToken(access_token);
        }

        return response.data;
    } catch (error) {
        console.error('Barber registration error:', error);
        throw error;
    }
};

export const sendOtp = async (email: string): Promise<any> => {
    try {
        const response = await api.post('/auth/send-otp', { email });
        return response.data;
    } catch (error) {
        console.error('Send OTP error:', error);
        throw error;
    }
};

export const verifyOtp = async (email: string, code: string): Promise<LoginResponse> => {
    try {
        const response = await api.post<LoginResponse>('/auth/verify-otp', { email, code });
        const { access_token } = response.data;

        if (access_token) {
            await saveAuthToken(access_token);
        }

        return response.data;
    } catch (error) {
        console.error('Verify OTP error:', error);
        throw error;
    }
};

export const logout = async (): Promise<void> => {
    await clearAuth();
};

export const updateBarberProfile = async (data: any): Promise<any> => {
    try {
        const response = await api.patch('/auth/barber/profile', data);
        return response.data;
    } catch (error) {
        console.error('Update barber profile error:', error);
        throw error;
    }
};

export const changeBarberPassword = async (data: any): Promise<any> => {
    try {
        const response = await api.patch('/auth/barber/change-password', data);
        return response.data;
    } catch (error) {
        console.error('Change barber password error:', error);
        throw error;
    }
};

export const validateToken = async (): Promise<{ valid: boolean; user?: any }> => {
    const response = await api.get('/auth/validate');
    return response.data;
};

const authService = {
    loginCustomer,
    loginBarber,
    registerCustomer,
    registerBarber,
    sendOtp,
    verifyOtp,
    logout,
    updateBarberProfile,
    changeBarberPassword,
    validateToken,
};

export default authService;
