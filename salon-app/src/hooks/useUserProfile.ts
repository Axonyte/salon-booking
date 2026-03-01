import { useQuery } from '@tanstack/react-query';
import { getUserBasicProfile } from '../services/users';

/**
 * Hook to fetch basic profile information for a user (customer or barber)
 * @param id User ID
 * @param type 'customer' or 'barber'
 * @param enabled Whether the query should be enabled
 */
export const useUserProfile = (id?: string, type?: 'customer' | 'barber', enabled: boolean = true) => {
    return useQuery({
        queryKey: ['userBasicProfile', id, type],
        queryFn: () => id && type ? getUserBasicProfile(id, type) : Promise.reject('Missing ID or Type'),
        enabled: !!(id && type && enabled),
        staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });
};

export default useUserProfile;
