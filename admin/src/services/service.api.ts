import axiosInstance from "@/api/axios";

export interface Service {
    id: string;
    name: string;
    description: string;
    price: number;
    duration: string;
    isGlobal: boolean;
    branchId?: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateServiceDto {
    name: string;
    description: string;
    price: number;
    duration: string;
    branchId?: string;
    isGlobal?: boolean;
}

class ServiceApi {
    async getAll(branchId?: string): Promise<Service[]> {
        const params = branchId ? { branchId } : {};
        const response = await axiosInstance.get<Service[]>("/super-admin/services", { params });
        return response.data;
    }

    async getById(id: string): Promise<Service> {
        const response = await axiosInstance.get<Service>(`/super-admin/services/${id}`);
        return response.data;
    }

    async create(data: CreateServiceDto): Promise<Service> {
        const response = await axiosInstance.post<Service>("/super-admin/services", data);
        return response.data;
    }

    async update(id: string, data: Partial<CreateServiceDto>): Promise<Service> {
        const response = await axiosInstance.patch<Service>(`/super-admin/services/${id}`, data);
        return response.data;
    }

    async delete(id: string): Promise<void> {
        await axiosInstance.delete(`/super-admin/services/${id}`);
    }
}

export const serviceApi = new ServiceApi();
export default serviceApi;
