"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PACKAGES_DATA, apiDelay } from "@/api/mockData";
import { toast } from "react-hot-toast";

export const usePackages = () => {
    return useQuery({
        queryKey: ["packages"],
        queryFn: async () => {
            await apiDelay();
            return PACKAGES_DATA;
        },
    });
};

export const useAddPackage = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newPackage: any) => {
            await apiDelay(1500);
            return { ...newPackage, id: Math.random() };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["packages"] });
            toast.success("Package created successfully!");
        },
    });
};

export const useTogglePackageStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, status }: { id: number; status: string }) => {
            await apiDelay(500);
            return { id, status };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["packages"] });
            toast.success("Package status updated.");
        },
    });
};
