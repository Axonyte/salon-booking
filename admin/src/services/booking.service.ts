import axiosInstance from "@/api/axios";

export const bookingService = {
    getAll: async (branchId?: string) => {
        const params = branchId ? { branchId } : {};
        const response = await axiosInstance.get(`/super-admin/bookings`, { params });
        return response.data;
    },

    getOne: async (id: string) => {
        const response = await axiosInstance.get(`/super-admin/bookings/${id}`);
        return response.data;
    },

    updateStatus: async (id: string, status: string) => {
        const response = await axiosInstance.patch(`/super-admin/bookings/${id}/status`, { status });
        return response.data;
    },

    reassign: async (id: string, newBarberId: string, note?: string) => {
        const response = await axiosInstance.patch(`/super-admin/bookings/${id}/reassign`, {
            newBarberId,
            note
        });
        return response.data;
    },

    reschedule: async (id: string, data: any) => {
        const response = await axiosInstance.patch(`/super-admin/bookings/${id}/reschedule`, data);
        return response.data;
    },

    create: async (data: any) => {
        const response = await axiosInstance.post(`/super-admin/bookings`, data);
        return response.data;
    }
};
