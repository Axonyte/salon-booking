import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiDelay } from "@/api/mockData";
import toast from "react-hot-toast";

// Mock Closures Data
const CLOSURES_DATA = [
    { id: 1, date: "2026-01-01", reason: "New Year Holiday" }
];

export const useBranchClosures = () => {
    return useQuery({
        queryKey: ["branchClosures"],
        queryFn: async () => {
            await apiDelay(800);
            return CLOSURES_DATA;
        },
    });
};

export const useScheduleClosure = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newClosure: any) => {
            await apiDelay(1500);
            return { id: Math.random(), ...newClosure };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["branchClosures"] });
            toast.success("Closure scheduled successfully!");
        }
    });
};

export const useRemoveClosure = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            await apiDelay(800);
            return id;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["branchClosures"] });
            toast.success("Closure removed.");
        }
    });
};
