import { useQuery } from '@tanstack/react-query';
import { getBarberAvailability, BarberBooking } from '../../services/barbers';

export const useBarberAvailability = (barberId: string, date?: string, startDate?: string, endDate?: string) => {
    return useQuery<BarberBooking[]>({
        queryKey: ['barberAvailability', barberId, date, startDate, endDate],
        queryFn: () => getBarberAvailability(barberId, date, startDate, endDate),
        enabled: !!barberId && (!!date || (!!startDate && !!endDate)),
    });
};

export default useBarberAvailability;
