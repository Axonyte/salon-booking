import axiosInstance from "@/api/axios";

export interface WorkingHours {
    day: string;
    open: string;
    close: string;
    closed: boolean;
}

export interface Branch {
    id?: string;
    _id: string;
    name: string;
    address: string;
    phone: string;
    mapsUrl?: string;
    isOpen: boolean;
    workingHours: WorkingHours[];
    isActive: boolean;
    metadata?: Record<string, any>;
    createdAt: string;
    updatedAt: string;
}

class BranchService {
    async getMyBranch(): Promise<Branch> {
        const response = await axiosInstance.get<Branch>("/branch-admin/branch");
        return response.data;
    }

    async updateMyBranch(data: Partial<Branch>): Promise<Branch> {
        const response = await axiosInstance.patch<Branch>(`/branch-admin/branch`, data);
        return response.data;
    }

    async updateOperational(data: {
        address?: string;
        phone?: string;
        mapsUrl?: string;
        isOpen?: boolean;
        workingHours?: WorkingHours[];
    }): Promise<Branch> {
        const response = await axiosInstance.patch<Branch>(`/branch-admin/branch/operational`, data);
        return response.data;
    }
}

export const branchService = new BranchService();
