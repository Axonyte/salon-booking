import { logoutAction, setAuthCookieAction } from "@/actions/auth.actions";
import axiosInstance from "@/api/axios";

export interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    branchId?: string;
    phone?: string;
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
     * Login as a branch admin
     */
    async login(credentials: LoginRequest): Promise<AuthResponse> {
        const response = await axiosInstance.post<AuthResponse>(
            "/auth/branch-admin/login",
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
     * Get current user profile from server (Branch Admin specific)
     */
    async getProfile(): Promise<User> {
        const response = await axiosInstance.get<User>("/auth/branch-admin/profile");
        return response.data;
    }

    /**
     * Validate branch admin token
     */
    async validate(): Promise<{ valid: boolean; user: User }> {
        const response = await axiosInstance.get<{ valid: boolean; user: User }>("/auth/branch-admin/validate");
        return response.data;
    }

    /**
     * Update branch admin profile
     */
    async updateProfile(formData: FormData): Promise<User> {
        const response = await axiosInstance.patch<User>(
            "/branch-admin/profile",
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            }
        );
        return response.data;
    }

    /**
     * Upload avatar separately via correct endpoint
     */
    async uploadAvatar(file: File): Promise<User> {
        const formData = new FormData();
        formData.append("file", file);
        const response = await axiosInstance.patch<User>(
            "/branch-admin/profile/avatar",
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            }
        );
        return response.data;
    }

    /**
     * Change branch admin password
     */
    async changePassword(passwordData: any): Promise<void> {
        await axiosInstance.patch("/branch-admin/profile/password", passwordData);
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
}

export const authService = new AuthService();
export default authService;
