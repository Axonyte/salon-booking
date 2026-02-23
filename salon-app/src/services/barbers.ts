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
    services?: string[];
}

export interface BarberStats {
    totalBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    pendingBookings: number;
    totalRevenue: number;
    averageRating: number;
}

export interface BarberDashboardData {
    stats: BarberStats;
    recentBookings: any[];
    upcomingBookings: any[];
}

export interface BarberBooking {
    id: string;
    customerId: any;
    barberId: string;
    branchId: string;
    serviceIds: any[];
    totalAmount: number;
    bookingDate: string;
    startTime: string;
    endTime: string;
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
    paymentStatus: 'pending' | 'paid' | 'failed';
    createdAt: string;
}

/**
 * Get detailed barber profile by ID
 */
export const getBarberById = async (id: string): Promise<Barber> => {
    const response = await api.get(`/barbers/${id}`);
    return response.data;
};

/**
 * Get barber profile by email
 */
export const getBarberByEmail = async (email: string): Promise<Barber> => {
    const response = await api.get(`/barbers/email/${email}`);
    return response.data;
};

/**
 * Update barber profile data
 */
export const updateBarberProfile = async (id: string, data: Partial<Barber>): Promise<Barber> => {
    const response = await api.patch('/barbers/profile', data);
    return response.data;
};

/**
 * Get dashboard statistics and bookings for the logged-in barber
 * The user-server extracts the barber ID from the JWT token automatically
 */
export const getBarberDashboard = async (): Promise<BarberDashboardData> => {
    const response = await api.get('/dashboard/barber');
    return response.data;
};

/**
 * Get all bookings for a specific barber with optional filters
 */
export const getBarberBookings = async (params: {
    barberId: string;
    status?: string;
    bookingDate?: string;
    startDate?: string;
    endDate?: string;
}): Promise<BarberBooking[]> => {
    const response = await api.get('/bookings', { params });
    return response.data;
};

/**
 * Update the status of a specific booking
 */
export const updateBookingStatus = async (bookingId: string, status: string): Promise<BarberBooking> => {
    const response = await api.patch(`/bookings/${bookingId}/status`, { status });
    return response.data;
};

/**
 * Get availability slots for a barber on a specific date range
 */
export const getBarberAvailability = async (
    barberId: string,
    params: {
        date?: string;
        startDate?: string;
        endDate?: string;
    }
): Promise<any[]> => {
    const response = await api.get(`/barbers/${barberId}/availability`, { params });
    return response.data;
};

/**
 * Get services associated with a barber's branch
 */
export const getBarberServices = async (branchId: string): Promise<any[]> => {
    const response = await api.get('/services', { params: { branchId } });
    return response.data;
};

const barberService = {
    getBarberById,
    getBarberByEmail,
    updateBarberProfile,
    getBarberDashboard,
    getBarberBookings,
    updateBookingStatus,
    getBarberAvailability,
    getBarberServices,
};

export default barberService;
