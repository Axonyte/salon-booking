import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiDelay } from "@/api/mockData";
import toast from "react-hot-toast";
import { authService } from "@/services/auth.service";
import { userService } from "@/services/user.service";

export const useUserProfile = () => {
    return useQuery({
        queryKey: ["userProfile"],
        queryFn: () => authService.getProfile(),
        retry: false,
    });
};

export const useBranchAdmins = (branchId?: string) => {
    return useQuery({
        queryKey: ["branchAdmins", branchId],
        queryFn: () => userService.getBranchAdmins(branchId),
    });
};

export const useCreateBranchAdmin = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: any) => userService.createBranchAdmin(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["branchAdmins"] });
            toast.success("Branch admin created!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to create admin");
        }
    });
};

export const useUpdateBranchAdmin = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string, data: any }) =>
            userService.updateBranchAdmin(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["branchAdmins"] });
            toast.success("Admin updated!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to update admin");
        }
    });
};

export const useUpdateProfile = () => {
    // ... existing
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
