import { useQuery } from '@tanstack/react-query';
import { getBarberBookings } from '../../services/barbers';

export const useBarberBookings = (barberId: string, status?: string) => {
    return useQuery({
        queryKey: ['barber-bookings', barberId, status],
        queryFn: () => getBarberBookings({
            barberId,
            status: status?.toLowerCase()
        }),
        enabled: !!barberId,
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
};

export default useBarberBookings;
