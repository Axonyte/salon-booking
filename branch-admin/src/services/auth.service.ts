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
     * Set secret cookie via Next.js API
     */
    async setSecretCookie(secret: string): Promise<void> {
        await fetch("/api/auth/set-secret", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ secret }),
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
     * Update branch admin profile
     */
    async updateProfile(formData: FormData): Promise<User> {
        const response = await axiosInstance.put<User>(
            "/users/branch-admin/profile",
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
