import { useQuery } from '@tanstack/react-query';
import { getBarberDashboard } from '../../services/barbers';

export const useBarberDashboard = (barberId: string) => {
    return useQuery({
        queryKey: ['barber-dashboard', barberId],
        queryFn: () => getBarberDashboard(),
        enabled: !!barberId,
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
};

export default useBarberDashboard;
