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

                // Fetch fresh profile data for ALL users
                try {
                    const profileResponse = await api.get('/auth/profile');
                    if (profileResponse.data) {
                        // Robust merge: Preserve userType from token, prefer profile data for other fields
                        const mergedUser = {
                            ...tokenResult.user,
                            ...profileResponse.data,
                            userType: tokenResult.user.userType?.toUpperCase(), // Force preserve userType from token
                            id: tokenResult.user.sub || tokenResult.user.id || profileResponse.data.id || profileResponse.data._id,
                            branchId: profileResponse.data.branchId?.$oid ||
                                (typeof profileResponse.data.branchId === 'object' ? profileResponse.data.branchId.toString() : profileResponse.data.branchId) ||
                                tokenResult.user.branchId
                        };
                        return {
                            ...tokenResult,
                            user: mergedUser
                        };
                    }
                } catch (profileError: any) {
                    // If profile doesn't exist (e.g. 404), auto-logout if it's a critical error
                    if (profileError.response?.status === 401 || profileError.response?.status === 404) {
                        console.log('Profile not found or unauthorized during fetch, auto-logging out...');
                        await clearAuth();
                        return { valid: false };
                    }
                    // For other errors, we can still fall back to token data but maybe we should still return valid: true
                    console.error('Non-critical profile fetch error:', profileError);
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
        // Ensure ID consistency across the app
        id: data.user.id || data.user.sub || data.user._id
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
