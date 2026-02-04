import api from './api';

export interface Barber {
    id: string;
    name: string;
    email: string;
    phone?: string;
    branchId: string;
    specialization?: string;
    bio?: string;
    rating?: number;
    experience?: number;
    avatar?: string;
}

export interface BarberBooking {
    id: string;
    startTime: string;
    endTime: string;
    status: string;
}

export const getBarberById = async (id: string): Promise<Barber> => {
    const response = await api.get(`/customer/barbers/${id}`);
    return response.data;
};

export const getBarberAvailability = async (
    barberId: string,
    date?: string,
    startDate?: string,
    endDate?: string
): Promise<BarberBooking[]> => {
    const response = await api.get(`/customer/barbers/${barberId}/availability`, {
        params: { date, startDate, endDate }
    });
    return response.data;
};

const barberService = {
    getBarberById,
    getBarberAvailability,
};

export default barberService;
