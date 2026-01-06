import axiosInstance from "@/api/axios";

export interface Service {
    _id: string;
    name: string;
    description: string;
    price: number;
    duration: string;
    isGlobal: boolean;
    isActive: boolean;
    branchId?: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateServiceDto {
    name: string;
    description: string;
    price: number;
    duration: string;
    isActive?: boolean;
}

class ServiceApi {
    async getAll(): Promise<Service[]> {
        const response = await axiosInstance.get<Service[]>("/branch-admin/services");
        return response.data.map(s => this.normalize(s));
    }

    async getById(id: string): Promise<Service> {
        const response = await axiosInstance.get<Service>(`/branch-admin/services/${id}`);
        return this.normalize(response.data);
    }

    async create(data: CreateServiceDto): Promise<Service> {
        const response = await axiosInstance.post<Service>("/branch-admin/services", data);
        return this.normalize(response.data);
    }

    async update(id: string, data: Partial<CreateServiceDto>): Promise<Service> {
        const response = await axiosInstance.put<Service>(`/branch-admin/services/${id}`, data);
        return this.normalize(response.data);
    }

    private normalize(service: any): any {
        if (!service) return service;
        return {
            ...service,
            id: service.id || service._id,
        };
    }

    async delete(id: string): Promise<void> {
        await axiosInstance.delete(`/branch-admin/services/${id}`);
    }
}

export const serviceApi = new ServiceApi();
export default serviceApi;
