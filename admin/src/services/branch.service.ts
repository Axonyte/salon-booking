import axiosInstance from "@/api/axios";

export interface Branch {
    id: string;
    name: string;
    address: string;
    phone: string;
    email: string;
    status: "active" | "inactive";
}

export interface CreateBranchRequest {
    name: string;
    address: string;
    phone: string;
    email: string;
}

class BranchService {
    async getAll(): Promise<Branch[]> {
        const response = await axiosInstance.get<Branch[]>("/branches");
        return response.data;
    }

    async getById(id: string): Promise<Branch> {
        const response = await axiosInstance.get<Branch>(`/branches/${id}`);
        return response.data;
    }

    async create(data: CreateBranchRequest): Promise<Branch> {
        const response = await axiosInstance.post<Branch>("/branches", data);
        return response.data;
    }

    async update(id: string, data: Partial<CreateBranchRequest>): Promise<Branch> {
        const response = await axiosInstance.patch<Branch>(`/branches/${id}`, data);
        return response.data;
    }

    async delete(id: string): Promise<void> {
        await axiosInstance.delete(`/branches/${id}`);
    }

    async getBranchAccessUrl(branchId: string): Promise<{ url: string }> {
        const response = await axiosInstance.post<{ url: string }>(`/auth/generate-branch-access/${branchId}`);
        return response.data;
    }
}


export const branchService = new BranchService();
export default branchService;
