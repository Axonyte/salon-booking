import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import authService, { User } from "@/services/auth.service";
import toast from "react-hot-toast";

// Query Keys
export const profileKeys = {
    all: ["profile"] as const,
    detail: () => [...profileKeys.all, "detail"] as const,
};

// Profile Query
export function useProfile() {
    return useQuery({
        queryKey: profileKeys.detail(),
        queryFn: () => authService.getProfile(),
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
}

// Update Profile Mutation
export function useUpdateProfile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: { name?: string; email?: string }) =>
            authService.updateProfile(data),
        onMutate: async (newData) => {
            // Cancel outgoing refetches
            await queryClient.cancelQueries({ queryKey: profileKeys.detail() });

            // Snapshot previous value
            const previousProfile = queryClient.getQueryData<User>(profileKeys.detail());

            // Optimistically update
            if (previousProfile) {
                queryClient.setQueryData<User>(profileKeys.detail(), {
                    ...previousProfile,
                    ...newData,
                });
            }

            return { previousProfile };
        },
        onError: (err, newData, context) => {
            // Rollback on error
            if (context?.previousProfile) {
                queryClient.setQueryData(profileKeys.detail(), context.previousProfile);
            }
            toast.error("Failed to update profile");
        },
        onSuccess: () => {
            toast.success("Profile updated successfully!");
        },
        onSettled: () => {
            // Refetch after mutation
            queryClient.invalidateQueries({ queryKey: profileKeys.detail() });
        },
    });
}

// Change Password Mutation
export function useChangePassword() {
    return useMutation({
        mutationFn: (data: { currentPassword: string; newPassword: string }) =>
            authService.changePassword(data),
        onSuccess: () => {
            toast.success("Password changed successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to change password");
        },
    });
}
export function useUpdateAvatar() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (file: File) => authService.updateAvatar(file),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["profile"] });
            toast.success("Profile photo updated successfully");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to update profile photo");
        },
    });
}
