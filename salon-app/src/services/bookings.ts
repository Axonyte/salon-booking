import api from './api';

export const getBookings = async (filters: {
    barberId?: string;
    bookingDate?: string;
    status?: string;
    branchId?: string;
}) => {
    const response = await api.get('/customer/bookings', { params: filters });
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

export const updateBookingStatus = async (id: string, status: string) => {
    const response = await api.patch(`/customer/bookings/${id}/status`, { status });
    return response.data;
};

export const getBooking = async (id: string) => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
};

export const updateBookingStatusGeneric = async (id: string, status: string) => {
    const response = await api.patch(`/bookings/${id}/status`, { status });
    return response.data;
};

export const submitBookingReview = async (id: string, review: { rating: number, note: string }) => {
    const response = await api.patch(`/customer/bookings/${id}`, {
        customerAction: {
            status: 'completed',
            review
        }
    });
    return response.data;
};
