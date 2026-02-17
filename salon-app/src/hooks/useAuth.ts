import { useAuthContext } from '../context/AuthContext';
import { loginCustomer, loginBarber, registerCustomer } from '../services/auth';
import { useQueryClient } from '@tanstack/react-query';

export const useAuth = () => {
    const { user, isLoading, isAuthenticated, logout, checkAuth } = useAuthContext();
    const queryClient = useQueryClient();

    const login = async (email: string, password: string, role: string = 'customer') => {
        let response;
        if (role.toUpperCase() === 'BARBER') {
            response = await loginBarber(email, password);
        } else {
            response = await loginCustomer(email, password);
        }
        // After successful login, invalidate and refetch auth status
        await queryClient.invalidateQueries({ queryKey: ['auth-status'] });
        return response;
    };

    const register = async (data: any) => {
        const response = await registerCustomer(data);
        await queryClient.invalidateQueries({ queryKey: ['auth-status'] });
        return response;
    };

    return {
        user,
        isLoading,
        isAuthenticated,
        login,
        register,
        logout,
        checkAuth,
    };
};
