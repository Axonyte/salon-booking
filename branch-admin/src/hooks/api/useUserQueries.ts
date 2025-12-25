import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiDelay } from "@/api/mockData";
import toast from "react-hot-toast";

// Mock User Data
const USER_PROFILE = {
    fullName: "Musharof Chowdhury",
    email: "admin@salon.com",
    phone: "+971 50 123 4567",
    role: "Branch Manager",
    avatar: "/images/user/user-01.jpg",
    notifications: {
        email: true,
        browser: true,
        sms: false
    }
};

export const useUserProfile = () => {
    return useQuery({
        queryKey: ["userProfile"],
        queryFn: async () => {
            await apiDelay(1000);
            return USER_PROFILE;
        },
    });
};

export const useUpdateProfile = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (updatedData: any) => {
            await apiDelay(1200);
            return updatedData;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["userProfile"] });
            toast.success("Profile updated successfully!");
        }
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
