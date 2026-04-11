import axiosInstance from "@/api/axios";

export interface Barber {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
    bio?: string;
    experience?: number;
    specialization?: string;
    branch_id: {
        id: string;
        name: string;
    } | string;
    isActive: boolean;
    services?: string[];
    gallery?: string[];
    /** Weekly schedule (barber app) or legacy `{ start, end }` */
    workingHours?: Record<string, unknown>;
    branchId: string;
    status: 'active' | 'inactive' | 'on_leave';
    createdAt: string;
    updatedAt: string;
}

export interface CreateBarberDto {
    name: string;
    email: string;
    password?: string;
    phone?: string;
    specialization?: string;
    avatar?: string;
    branchId: string;
    services?: string[];
    workingHours?: Record<string, unknown>;
}

class BarberService {
    async getAll(branchId?: string): Promise<Barber[]> {
        const params = branchId ? { branchId } : {};
        const response = await axiosInstance.get<Barber[]>("/super-admin/barbers", { params });
        return response.data;
    }

    async getById(id: string): Promise<Barber> {
        const response = await axiosInstance.get<Barber>(`/super-admin/barbers/${id}`);
        return response.data;
    }

    async create(data: CreateBarberDto): Promise<Barber> {
        const response = await axiosInstance.post<Barber>("/super-admin/barbers", data);
        return response.data;
    }

    async update(id: string, data: Partial<CreateBarberDto>): Promise<Barber> {
        const response = await axiosInstance.patch<Barber>(`/super-admin/barbers/${id}`, data);
        return response.data;
    }

    async uploadAvatar(id: string, file: File): Promise<Barber> {
        const formData = new FormData();
        formData.append("file", file);
        const response = await axiosInstance.patch<Barber>(`/super-admin/barbers/${id}/avatar`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data;
    }

    async uploadGalleryImage(id: string, file: File): Promise<Barber> {
        const formData = new FormData();
        formData.append("file", file);
        const response = await axiosInstance.post<Barber>(`/super-admin/barbers/${id}/gallery`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data;
    }

    async removeGalleryImage(id: string, imageKey: string): Promise<Barber> {
        const response = await axiosInstance.delete<Barber>(`/super-admin/barbers/${id}/gallery`, {
            data: { imageKey },
        });
        return response.data;
    }

    async delete(id: string): Promise<void> {
        await axiosInstance.delete(`/super-admin/barbers/${id}`);
    }

    async resetPassword(id: string, password: string): Promise<void> {
        await axiosInstance.post(`/super-admin/barbers/${id}/reset-password`, { password });
    }

    async getAvailability(id: string, params: { date?: string; startDate?: string; endDate?: string }): Promise<any[]> {
        const response = await axiosInstance.get<any[]>(`/super-admin/barbers/${id}/availability`, { params });
        return response.data;
    }
}

export const barberService = new BarberService();
export default barberService;
