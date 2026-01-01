import axiosInstance from "@/api/axios";

export interface WorkingHours {
    day: string;
    open: string;
    close: string;
    closed: boolean;
}

export interface Branch {
    id: string;
    name: string;
    address: string;
    phone: string;
    email: string;
    status: "active" | "inactive";
    isOpen?: boolean;
    workingHours?: WorkingHours[];
    mapsUrl?: string;
    isActive?: boolean;
    metadata?: Record<string, any>;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateBranchRequest {
    name: string;
    address: string;
    phone: string;
    email: string;
}

class BranchService {
    async getAll(): Promise<Branch[]> {
        const response = await axiosInstance.get<Branch[]>("/super-admin/branches");
        return response.data;
    }

    async getById(id: string): Promise<Branch> {
        const response = await axiosInstance.get<Branch>(`/super-admin/branches/${id}`);
        return response.data;
    }

    async create(data: CreateBranchRequest): Promise<Branch> {
        const response = await axiosInstance.post<Branch>("/super-admin/branches", data);
        return response.data;
    }

    async update(id: string, data: Partial<CreateBranchRequest>): Promise<Branch> {
        const response = await axiosInstance.patch<Branch>(`/super-admin/branches/${id}`, data);
        return response.data;
    }

    async updateOperational(id: string, data: {
        address?: string;
        phone?: string;
        mapsUrl?: string;
        isOpen?: boolean;
        workingHours?: WorkingHours[];
    }): Promise<Branch> {
        const response = await axiosInstance.patch<Branch>(`/super-admin/branches/${id}/operational`, data);
        return response.data;
    }

    async delete(id: string): Promise<void> {
        await axiosInstance.delete(`/super-admin/branches/${id}`);
    }
}

export const branchService = new BranchService();
export default branchService;
