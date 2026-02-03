import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getBookings, updateBookingStatus } from '../../services/bookings';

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

export const useUpdateBookingStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) => updateBookingStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bookings'] });
        },
    });
};

export default useCustomerBookings;
