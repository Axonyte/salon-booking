import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';

const getBarberGallery = async (barberId: string): Promise<any[]> => {
    const response = await api.get(`/customer/barbers/${barberId}/gallery`);
    return response.data;
};

export const useCustomerBarberGallery = (barberId: string) => {
    return useQuery({
        queryKey: ['barberGallery', barberId],
        queryFn: () => getBarberGallery(barberId),
        enabled: !!barberId,
    });
};

export default useCustomerBarberGallery;
