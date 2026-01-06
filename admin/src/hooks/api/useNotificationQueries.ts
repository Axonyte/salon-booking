import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { NOTIFICATIONS_DATA, apiDelay } from "@/api/mockData";
import toast from "react-hot-toast";

export const useNotifications = (branchId?: string) => {
    return useQuery({
        queryKey: ["notifications", branchId],
        queryFn: async () => {
            await apiDelay(800);
            return NOTIFICATIONS_DATA;
        },
    });
};

export const useMarkAllRead = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async () => {
            await apiDelay(500);
            return true;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
            toast.success("Marked all as read.");
        }
    });
};

export const useDismissNotification = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            await apiDelay(300);
            return id;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
        }
    });
};
