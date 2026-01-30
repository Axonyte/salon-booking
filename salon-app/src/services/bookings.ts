import api from './api';

export const getBookings = async (filters: {
    barberId?: string;
    bookingDate?: string;
    status?: string;
    branchId?: string;
}) => {
    const response = await api.get('/bookings', { params: filters });
    return response.data;
};

export const createBooking = async (bookingData: any) => {
    const response = await api.post('/bookings', bookingData);
    return response.data;
};
