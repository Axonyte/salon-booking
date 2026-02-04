import React, { createContext, useContext, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter, useSegments } from 'expo-router';
import { validateToken, logout as authLogout } from '../services/auth';
import { getAuthToken, clearAuth } from '../utils/storage';
import { getCustomerProfile } from '../services/customers';
import api from '../services/api';

interface AuthContextType {
    user: any;
    isLoading: boolean;
    isAuthenticated: boolean;
    logout: () => Promise<void>;
    checkAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const router = useRouter();
    const segments = useSegments();
    const queryClient = useQueryClient();

    // Setup 401 interceptor to handle invalid tokens
    useEffect(() => {
        const interceptorId = api.interceptors.response.use(
            (response) => response,
            async (error) => {
                if (error.response?.status === 401) {
                    // Token is invalid, clear auth and invalidate query
                    await clearAuth();
                    queryClient.setQueryData(['auth-status'], { valid: false });
                }
                return Promise.reject(error);
            }
        );

        return () => {
            api.interceptors.response.eject(interceptorId);
        };
    }, [queryClient]);

    const { data, isLoading, refetch } = useQuery({
        queryKey: ['auth-status'],
        queryFn: async () => {
            const token = await getAuthToken();
            if (!token) return { valid: false };

            const tokenResult = await validateToken();
            if (!tokenResult.valid) return { valid: false };

            // Verify customer exists in database
            try {
                await getCustomerProfile();
                return tokenResult;
            } catch (error: any) {
                // If customer doesn't exist (404), auto-logout
                if (error.response?.status === 404) {
                    console.log('Customer not found in database, auto-logging out...');
                    await clearAuth();
                    return { valid: false };
                }
                // For other errors, still consider token valid
                return tokenResult;
            }
        },
        retry: false,
    });

    const isAuthenticated = !!data?.valid;
    const user = data?.user ? {
        ...data.user,
        id: data.user.sub
    } : null;

    useEffect(() => {
        if (isLoading) return;

        const inAuthGroup = segments[0] === 'auth';

        if (!isAuthenticated && !inAuthGroup) {
            // Redirect to role selection if not authenticated and not in auth screens
            router.replace('/auth/role-selection' as any);
        } else if (isAuthenticated && inAuthGroup) {
            // Redirect to home if authenticated and in auth screens
            router.replace('/home');
        }
    }, [isAuthenticated, segments, isLoading]);

    const logout = async () => {
        await authLogout();
        queryClient.setQueryData(['auth-status'], { valid: false });
        router.replace('/auth/role-selection' as any);
    };

    return (
        <AuthContext.Provider value={{
            user,
            isLoading,
            isAuthenticated,
            logout,
            checkAuth: refetch,
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuthContext = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuthContext must be used within an AuthProvider');
    }
    return context;
};
