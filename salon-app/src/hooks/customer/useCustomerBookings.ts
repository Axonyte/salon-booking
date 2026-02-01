import { useQuery } from '@tanstack/react-query';
import { getBookings } from '../../services/bookings';

export const useCustomerBookings = (filters: {
    barberId?: string;
    bookingDate?: string;
    status?: string;
    branchId?: string;
    customerId?: string;
}) => {
    return useQuery({
        queryKey: ['bookings', filters],
        queryFn: () => getBookings(filters),
        enabled: true, // Backend handles customerId via token
    });
};

export default useCustomerBookings;
