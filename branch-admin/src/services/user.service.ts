import axiosInstance from "@/api/axios";
import { User } from "./auth.service";

class UserService {
    async getBranchAdmins(): Promise<User[]> {
        const response = await axiosInstance.get<User[]>("/users/branch-admins");
        return response.data;
    }

    async createBranchAdmin(data: any): Promise<User> {
        const response = await axiosInstance.post<User>("/users/branch-admin", data);
        return response.data;
    }

    async updateBranchAdmin(id: string, data: any): Promise<User> {
        const response = await axiosInstance.patch<User>(`/users/branch-admin/${id}`, data);
        return response.data;
    }
}

export const userService = new UserService();
