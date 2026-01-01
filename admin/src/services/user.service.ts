import axiosInstance from "@/api/axios";

export interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    branchId?: string | null;
    avatar?: string;
}

export interface CreateBranchAdminRequest {
    name: string;
    email: string;
    password?: string;
    branchId?: string | null;
}

class UserService {
    async getBranchAdmins(branchId?: string): Promise<User[]> {
        const url = branchId ? `/super-admin/users/branch-admins?branchId=${branchId}` : "/super-admin/users/branch-admins";
        const response = await axiosInstance.get<User[]>(url);
        return response.data;
    }

    async createBranchAdmin(data: CreateBranchAdminRequest): Promise<User> {
        const response = await axiosInstance.post<User>("/super-admin/users/branch-admin", data);
        return response.data;
    }

    async updateBranchAdmin(id: string, data: Partial<CreateBranchAdminRequest>): Promise<User> {
        const response = await axiosInstance.patch<User>(`/super-admin/users/branch-admin/${id}`, data);
        return response.data;
    }

    async deleteUser(id: string): Promise<void> {
        await axiosInstance.delete(`/super-admin/users/${id}`);
    }
}

export const userService = new UserService();
export default userService;
