import { useAuthContext } from '../context/AuthContext';
import { loginCustomer } from '../services/auth';
import { useQueryClient } from '@tanstack/react-query';

export const useAuth = () => {
    const { user, isLoading, isAuthenticated, logout, checkAuth } = useAuthContext();
    const queryClient = useQueryClient();

    const login = async (email: string, password: string) => {
        const response = await loginCustomer(email, password);
        // After successful login, invalidate and refetch auth status
        await queryClient.invalidateQueries({ queryKey: ['auth-status'] });
        return response;
    };

    return {
        user,
        isLoading,
        isAuthenticated,
        login,
        logout,
        checkAuth,
    };
};
