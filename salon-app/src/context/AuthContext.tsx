import React, { createContext, useContext, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter, useSegments } from 'expo-router';
import { validateToken, logout as authLogout } from '../services/auth';
import { getAuthToken, clearAuth } from '../utils/storage';
import { getCustomerProfile } from '../services/customers';
import api from '../services/api';
import SessionErrorModal from '../components/common/SessionErrorModal';

interface AuthContextType {
    user: any;
    isLoading: boolean;
    isFetching: boolean;
    isAuthenticated: boolean;
    logout: () => Promise<void>;
    checkAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const router = useRouter();
    const segments = useSegments();
    const queryClient = useQueryClient();
    const [showSessionError, setShowSessionError] = useState(false);
    const [errorDetails, setErrorDetails] = useState({ title: '', message: '' });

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

    const { data, isLoading, isFetching, refetch } = useQuery({
        queryKey: ['auth-status'],
        queryFn: async () => {
            const token = await getAuthToken();
            if (!token) return { valid: false };

            try {
                const tokenResult = await validateToken();
                if (!tokenResult.valid) {
                    setErrorDetails({
                        title: 'Session Expired',
                        message: 'Your session has expired. Please login again to continue.'
                    });
                    setShowSessionError(true);
                    return { valid: false };
                }

                // Only verify customer profile for customer users
                const userType = tokenResult.user?.userType?.toUpperCase();
                if (userType === 'CUSTOMER') {
                    try {
                        await getCustomerProfile();
                    } catch (error: any) {
                        // If customer doesn't exist (404), auto-logout
                        if (error.response?.status === 404) {
                            console.log('Customer not found in database, auto-logging out...');
                            await clearAuth();
                            return { valid: false };
                        }
                    }
                }
                return tokenResult;
            } catch (error: any) {
                console.error('Auth check error:', error);
                setErrorDetails({
                    title: 'Connection Error',
                    message: 'We are having trouble connecting to the server. Please check your internet and try again.'
                });
                setShowSessionError(true);
                return { valid: false };
            }
        },
        retry: false,
    });

    const isAuthenticated = !!data?.valid;
    const user = data?.user ? {
        ...data.user,
        id: data.user.sub || data.user.id || data.user._id
    } : null;

    const logout = async () => {
        await authLogout();
        queryClient.setQueryData(['auth-status'], { valid: false });
        setShowSessionError(false);
        router.replace('/auth/role-selection' as any);
    };

    const handleLoginAgain = async () => {
        await clearAuth();
        queryClient.setQueryData(['auth-status'], { valid: false });
        setShowSessionError(false);
        router.replace('/auth/role-selection' as any);
    };

    return (
        <AuthContext.Provider value={{
            user,
            isLoading,
            isFetching,
            isAuthenticated,
            logout,
            checkAuth: refetch,
        }}>
            {children}
            <SessionErrorModal
                visible={showSessionError}
                title={errorDetails.title}
                message={errorDetails.message}
                onAction={handleLoginAgain}
            />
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
