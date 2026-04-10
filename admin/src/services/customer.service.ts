import axiosInstance from "@/api/axios";

export interface Customer {
    id: string;
    _id?: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export const customerService = {
    getAll: async (params?: any): Promise<Customer[]> => {
        const response = await axiosInstance.get("/customers", { params });
        return response.data;
    },

    getById: async (id: string): Promise<Customer> => {
        const response = await axiosInstance.get(`/customers/${id}`);
        return response.data;
    },

    getBookings: async (id: string): Promise<any[]> => {
        const response = await axiosInstance.get(`/customers/${id}/bookings`);
        return response.data;
    },

    toggleStatus: async (id: string, isActive: boolean): Promise<Customer> => {
        const response = await axiosInstance.patch(`/customers/${id}/status`, { isActive });
        return response.data;
    },

    update: async (id: string, data: Partial<Customer>): Promise<Customer> => {
        const response = await axiosInstance.patch(`/customers/${id}`, data);
        return response.data;
    },
};
