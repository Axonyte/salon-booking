import axiosInstance from "@/api/axios";

export interface User {
    id: string;
    email: string;
    name: string;
    role: string;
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
     * Set authentication cookie via Next.js API
     */
    async setAuthCookie(token: string): Promise<void> {
        await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token }),
        });
    }

    /**
     * Clear authentication cookie via Next.js API
     */
    async clearAuthCookie(): Promise<void> {
        await fetch("/api/auth/logout", {
            method: "POST",
        });
    }

    /**
     * Get current user profile from server
     */
    async getProfile(): Promise<User> {
        const response = await axiosInstance.get<User>("/auth/profile");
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
        const response = await axiosInstance.put<User>("/users/profile", data);
        return response.data;
    }

    /**
     * Change password
     */
    async changePassword(data: { currentPassword: string; newPassword: string }): Promise<{ message: string }> {
        const response = await axiosInstance.post<{ message: string }>("/users/change-password", data);
        return response.data;
    }
}

export const authService = new AuthService();
export default authService;
