import api from './api';

export const getBookings = async (filters: {
    barberId?: string;
    bookingDate?: string;
    status?: string;
    branchId?: string;
}) => {
    const response = await api.get('/customer/bookings', { params: filters });
    console.log('[BOOKINGS-SERVICE] Filters:', filters);
    console.log('[BOOKINGS-SERVICE] Response:', response.data);
    return response.data;
};

export const getBookingById = async (id: string) => {
    const response = await api.get(`/customer/bookings/${id}`);
    return response.data;
};

export const createBooking = async (bookingData: any) => {
    const response = await api.post('/customer/bookings', bookingData);
    return response.data;
};
