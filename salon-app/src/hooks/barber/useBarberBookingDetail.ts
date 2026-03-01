import { useQuery } from '@tanstack/react-query';
import { getBooking } from '../../services/bookings';

export const useBarberBookingDetail = (bookingId: string | null) => {
    return useQuery({
        queryKey: ['barber-booking', bookingId],
        queryFn: () => getBooking(bookingId!),
        enabled: !!bookingId,
    });
};

export default useBarberBookingDetail;
