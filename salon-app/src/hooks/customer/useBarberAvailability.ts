import { useQuery } from '@tanstack/react-query';
import { getBarberAvailability, BarberBooking } from '../../services/barbers';

export const useBarberAvailability = (barberId: string, date: string) => {
    return useQuery<BarberBooking[]>({
        queryKey: ['barberAvailability', barberId, date],
        queryFn: () => getBarberAvailability(barberId, date),
        enabled: !!barberId && !!date,
    });
};

export default useBarberAvailability;
