import axiosInstance from "@/api/axios";
import { Service } from "./service.service";

export interface Package {
    id: string;
    name: string;
    description?: string;
    price: number;
    services: Service[];
    isActive: boolean;
    branchId: string;
    /** Storage key for image/icon; resolved to URL via signed URL when displaying */
    imageKey?: string;
    createdAt?: string;
}

export interface CreatePackageDto {
    name: string;
    description?: string;
    price: number;
    services: string[]; // Service IDs
    branchId: string;
    isActive?: boolean;
    imageKey?: string;
}

export interface UpdatePackageDto {
    name?: string;
    description?: string;
    price?: number;
    services?: string[]; // Service IDs
    isActive?: boolean;
    imageKey?: string;
}

class PackageService {
    async getAll(branchId?: string): Promise<Package[]> {
        const params = branchId ? { branchId } : {};
        const response = await axiosInstance.get<Package[]>("/super-admin/packages", { params });
        return response.data;
    }

    async getById(id: string): Promise<Package> {
        const response = await axiosInstance.get<Package>(`/super-admin/packages/${id}`);
        return response.data;
    }

    async create(data: CreatePackageDto): Promise<Package> {
        const response = await axiosInstance.post<Package>("/super-admin/packages", data);
        return response.data;
    }

    async update(id: string, data: UpdatePackageDto): Promise<Package> {
        const response = await axiosInstance.patch<Package>(`/super-admin/packages/${id}`, data);
        return response.data;
    }

    async delete(id: string): Promise<void> {
        await axiosInstance.delete(`/super-admin/packages/${id}`);
    }
}

export const packageService = new PackageService();
export default packageService;
