import { useQuery } from '@tanstack/react-query';
import { getBookingById } from '../../services/bookings';

export const useBookingDetail = (bookingId: string | null) => {
    return useQuery({
        queryKey: ['booking', bookingId],
        queryFn: () => getBookingById(bookingId!),
        enabled: !!bookingId,
    });
};

export default useBookingDetail;
