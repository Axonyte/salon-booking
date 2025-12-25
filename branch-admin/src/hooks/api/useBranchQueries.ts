"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BRANCH_INFO, WORKING_HOURS, apiDelay } from "@/api/mockData";
import { toast } from "react-hot-toast";

export const useBranchInfo = () => {
    return useQuery({
        queryKey: ["branch", "info"],
        queryFn: async () => {
            await apiDelay();
            return BRANCH_INFO;
        },
    });
};

export const useWorkingHours = () => {
    return useQuery({
        queryKey: ["branch", "hours"],
        queryFn: async () => {
            await apiDelay();
            return WORKING_HOURS;
        },
    });
};

export const useUpdateBranchInfo = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: any) => {
            await apiDelay(1200);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["branch", "info"] });
            toast.success("Branch information updated!");
        },
    });
};

export const useUpdateWorkingHours = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (hours: any) => {
            await apiDelay(1000);
            return hours;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["branch", "hours"] });
            toast.success("Working hours saved.");
        },
    });
};
