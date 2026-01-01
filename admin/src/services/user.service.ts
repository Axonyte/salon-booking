import axiosInstance from "@/api/axios";

export interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    branchId?: string | null;
}

export interface CreateBranchAdminRequest {
    name: string;
    email: string;
    password?: string;
    branchId?: string | null;
}

class UserService {
    async getBranchAdmins(branchId?: string): Promise<User[]> {
        const url = branchId ? `/users/branch-admins?branchId=${branchId}` : "/users/branch-admins";
        const response = await axiosInstance.get<User[]>(url);
        return response.data;
    }

    async createBranchAdmin(data: CreateBranchAdminRequest): Promise<User> {
        const response = await axiosInstance.post<User>("/users/branch-admin", data);
        return response.data;
    }

    async updateBranchAdmin(id: string, data: Partial<CreateBranchAdminRequest>): Promise<User> {
        const response = await axiosInstance.patch<User>(`/users/branch-admin/${id}`, data);
        return response.data;
    }

    async deleteUser(id: string): Promise<void> {
        await axiosInstance.delete(`/users/${id}`);
    }
}

export const userService = new UserService();
export default userService;
