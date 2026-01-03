import { logoutAction, setAuthCookieAction } from "@/actions/auth.actions";
import axiosInstance from "@/api/axios";

export interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    permissions: string[];
    avatar?: string;
    notifications?: {
        email: boolean;
        browser: boolean;
        sms: boolean;
    };
}

export interface AuthResponse {
    access_token: string;
    user: User;
}

export interface LoginRequest {
    email: string;
    password: string;
}

class AuthService {
    /**
     * Login as a super admin
     */
    async login(credentials: LoginRequest): Promise<AuthResponse> {
        const response = await axiosInstance.post<AuthResponse>(
            "/auth/super-admin/login",
            credentials
        );
        return response.data;
    }

    /**
     * Set authentication cookie via Server Action
     */
    async setAuthCookie(token: string): Promise<void> {
        await setAuthCookieAction(token);
    }

    /**
     * Clear authentication cookie via Server Action
     */
    async clearAuthCookie(): Promise<void> {
        await logoutAction();
    }

    /**
     * Get current user profile from server (Super Admin specific)
     */
    async getProfile(): Promise<User> {
        const response = await axiosInstance.get<User>("/auth/super-admin/profile");
        return response.data;
    }

    /**
     * Validate super admin token
     */
    async validate(): Promise<{ valid: boolean; user: User }> {
        const response = await axiosInstance.get<{ valid: boolean; user: User }>("/auth/super-admin/validate");
        return response.data;
    }

    /**
     * Handle logout logic
     */
    async logout(): Promise<void> {
        localStorage.removeItem("auth_token");
        await this.clearAuthCookie();
    }

    /**
     * Save token to local storage
     */
    saveToken(token: string): void {
        localStorage.setItem("auth_token", token);
    }

    /**
     * Get stored token
     */
    getToken(): string | null {
        if (typeof window === "undefined") return null;
        return localStorage.getItem("auth_token");
    }

    /**
     * Update user profile
     */
    async updateProfile(data: { name?: string; email?: string }): Promise<User> {
        const response = await axiosInstance.patch<User>("/super-admin/profile", data);
        return response.data;
    }

    /**
     * Update user avatar
     */
    async updateAvatar(file: File): Promise<User> {
        const formData = new FormData();
        formData.append("file", file);
        const response = await axiosInstance.patch<User>("/super-admin/profile/avatar", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data;
    }

    /**
     * Change password
     */
    async changePassword(data: { currentPassword: string; newPassword: string }): Promise<{ message: string }> {
        const response = await axiosInstance.post<{ message: string }>("/super-admin/profile/change-password", data);
        return response.data;
    }
}

export const authService = new AuthService();
export default authService;
