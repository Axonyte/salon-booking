import axiosInstance from "@/api/axios";

export interface Package {
    _id: string;
    name: string;
    description: string;
    price: number;
    services: string[];
    isGlobal: boolean;
    isActive: boolean;
    branchId: string;
    createdAt: string;
    updatedAt: string;
}

class PackageService {
    async getAll(): Promise<Package[]> {
        const response = await axiosInstance.get<Package[]>("/branch-admin/packages");
        return response.data.map(pkg => this.normalize(pkg));
    }

    async getById(id: string): Promise<Package> {
        const response = await axiosInstance.get<Package>(`/branch-admin/packages/${id}`);
        return this.normalize(response.data);
    }

    async create(data: any): Promise<Package> {
        const response = await axiosInstance.post<Package>("/branch-admin/packages", data);
        return this.normalize(response.data);
    }

    async update(id: string, data: any): Promise<Package> {
        const response = await axiosInstance.put<Package>(`/branch-admin/packages/${id}`, data);
        return this.normalize(response.data);
    }

    private normalize(pkg: any): any {
        if (!pkg) return pkg;
        return {
            ...pkg,
            id: pkg.id || pkg._id,
            status: pkg.isActive !== undefined ? (pkg.isActive ? "Active" : "Inactive") : pkg.status,
            services: Array.isArray(pkg.services) ? pkg.services.map((s: any) => s.name || s) : []
        };
    }

    async delete(id: string): Promise<void> {
        await axiosInstance.delete(`/branch-admin/packages/${id}`);
    }
}

export const packageService = new PackageService();
export default packageService;
