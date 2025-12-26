import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiDelay } from "@/api/mockData";
import toast from "react-hot-toast";

import { authService } from "@/services/auth.service";

export const useUserProfile = () => {
    return useQuery({
        queryKey: ["userProfile"],
        queryFn: async () => {
            return authService.getProfile();
        },
        retry: false,
    });
};

export const useUpdateProfile = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: FormData) => {
            return authService.updateProfile(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["userProfile"] });
            toast.success("Profile updated successfully");
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || "Failed to update profile";
            toast.error(message);
        },
    });
};

export const useChangePassword = () => {
    return useMutation({
        mutationFn: async (passwordData: any) => {
            await apiDelay(1500);
            return true;
        },
        onSuccess: () => {
            toast.success("Password changed successfully!");
        },
        onError: () => {
            toast.error("Failed to change password.");
        }
    });
};
