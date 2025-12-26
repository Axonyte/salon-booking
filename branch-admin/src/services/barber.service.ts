import axiosInstance from "@/api/axios";

export interface Barber {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    specialization?: string;
    avatar?: string;
    bio?: string;
    experience?: string;
    services?: string[];
    gallery?: string[];
    workingHours: {
        start: string;
        end: string;
    };
    branchId: string;
    status: 'active' | 'inactive';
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
}

class BarberService {
    async getAll(): Promise<Barber[]> {
        const response = await axiosInstance.get<Barber[]>("/barbers");
        return response.data;
    }

    async getById(id: string): Promise<Barber> {
        const response = await axiosInstance.get<Barber>(`/barbers/${id}`);
        return response.data;
    }

    async create(data: CreateBarberDto): Promise<Barber> {
        const response = await axiosInstance.post<Barber>("/barbers", data);
        return response.data;
    }

    async update(id: string, data: Partial<CreateBarberDto>): Promise<Barber> {
        const response = await axiosInstance.put<Barber>(`/barbers/${id}`, data);
        return response.data;
    }

    async delete(id: string): Promise<void> {
        await axiosInstance.delete(`/barbers/${id}`);
    }
}

export const barberService = new BarberService();
export default barberService;
