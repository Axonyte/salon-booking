import { useQuery } from '@tanstack/react-query';
import { getBarberById, Barber } from '../../services/barbers';

export const useBarber = (barberId: string) => {
    return useQuery<Barber>({
        queryKey: ['barber', barberId],
        queryFn: () => getBarberById(barberId),
        enabled: !!barberId,
    });
};

export default useBarber;
