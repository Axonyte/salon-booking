import api from './api';

export interface UserBasicProfile {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    phone?: string;
}

/**
 * Fetch basic profile info for a user (customer or barber)
 * @param id The user's ID
 * @param type 'customer' or 'barber'
 */
export const getUserBasicProfile = async (id: string, type: 'customer' | 'barber'): Promise<UserBasicProfile> => {
    // Both endpoints are proxied via user-server to salon-service
    // For customers: /auth/customer/profile/:id (if exists, else we might need to add/fix backend)
    // Actually, looking at salon-service, we have:
    // GET /barbers/:id
    // GET /customers/:id

    const endpoint = type === 'barber' ? `/barbers/${id}` : `/customers/${id}`;
    const response = await api.get<UserBasicProfile>(endpoint);
    return response.data;
};

const userService = {
    getUserBasicProfile,
};

export default userService;
