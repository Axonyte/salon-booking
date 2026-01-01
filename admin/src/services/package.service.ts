import axiosInstance from "@/api/axios";
import { Service } from "./service.service";

export interface Package {
    id?: string;
    _id?: string;
    name: string;
    description?: string;
    price: number;
    services: Service[];
    isGlobal: boolean;
    branchId?: string;
    createdAt?: string;
}

export interface CreatePackageDto {
    name: string;
    description?: string;
    price: number;
    services: string[]; // Service IDs
}

export interface UpdatePackageDto {
    name?: string;
    description?: string;
    price?: number;
    services?: string[]; // Service IDs
}

class PackageService {
    async getAll(): Promise<Package[]> {
        const response = await axiosInstance.get<Package[]>("/packages");
        return response.data;
    }

    async getById(id: string): Promise<Package> {
        const response = await axiosInstance.get<Package>(`/packages/${id}`);
        return response.data;
    }

    async create(data: CreatePackageDto): Promise<Package> {
        const response = await axiosInstance.post<Package>("/packages", data);
        return response.data;
    }

    async update(id: string, data: UpdatePackageDto): Promise<Package> {
        const response = await axiosInstance.put<Package>(`/packages/${id}`, data);
        return response.data;
    }

    async delete(id: string): Promise<void> {
        await axiosInstance.delete(`/packages/${id}`);
    }
}

export const packageService = new PackageService();
export default packageService;
