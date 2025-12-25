"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SERVICES_DATA, apiDelay } from "@/api/mockData";
import { toast } from "react-hot-toast";

export const useServices = () => {
    return useQuery({
        queryKey: ["services"],
        queryFn: async () => {
            await apiDelay();
            return SERVICES_DATA;
        },
    });
};

export const useAddService = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newService: any) => {
            await apiDelay(1200);
            return { ...newService, id: Math.random() };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["services"] });
            toast.success("Service created successfully!");
        },
    });
};

export const useToggleServiceStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, status }: { id: number; status: string }) => {
            await apiDelay(500);
            return { id, status };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["services"] });
            toast.success("Service status updated.");
        },
    });
};
