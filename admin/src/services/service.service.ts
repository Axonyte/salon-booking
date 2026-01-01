import axiosInstance from "@/api/axios";

export interface Service {
    id?: string;
    _id?: string;
    name: string;
    description?: string;
    price: number;
    duration: number; // Duration in minutes
    isGlobal: boolean;
    branchId?: string;
    createdAt?: string;
}

export interface CreateServiceDto {
    name: string;
    description?: string;
    price: number;
    duration: number; // Duration in minutes
}

export interface UpdateServiceDto {
    name?: string;
    description?: string;
    price?: number;
    duration?: number; // Duration in minutes
}

class ServiceService {
    async getAll(): Promise<Service[]> {
        const response = await axiosInstance.get<Service[]>("/services");
        return response.data;
    }

    async getById(id: string): Promise<Service> {
        const response = await axiosInstance.get<Service>(`/services/${id}`);
        return response.data;
    }

    async create(data: CreateServiceDto): Promise<Service> {
        const response = await axiosInstance.post<Service>("/services", data);
        return response.data;
    }

    async update(id: string, data: UpdateServiceDto): Promise<Service> {
        const response = await axiosInstance.put<Service>(`/services/${id}`, data);
        return response.data;
    }

    async delete(id: string): Promise<void> {
        await axiosInstance.delete(`/services/${id}`);
    }
}

export const serviceService = new ServiceService();
export default serviceService;
