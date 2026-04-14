import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { branchService, Branch } from "@/services/branch.service";
import toast from "react-hot-toast";

// Query Keys
export const branchKeys = {
    all: ["branches"] as const,
    lists: () => [...branchKeys.all, "list"] as const,
    list: (filters?: any) => [...branchKeys.lists(), filters] as const,
    details: () => [...branchKeys.all, "detail"] as const,
    detail: (id: string) => [...branchKeys.details(), id] as const,
};

// Branches List Query
export function useBranches() {
    return useQuery({
        queryKey: branchKeys.list(),
        queryFn: async () => {
            const branches = await branchService.getAll();
            return branches.filter((branch) => branch.isActive !== false);
        },
    });
}

// Single Branch Query
export function useBranch(id: string) {
    return useQuery({
        queryKey: branchKeys.detail(id),
        queryFn: async () => {
            const branch = await branchService.getById(id);
            return branch.isActive === false ? null : branch;
        },
        enabled: !!id,
    });
}

// Create Branch Mutation
export function useCreateBranch() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: any) => branchService.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: branchKeys.lists() });
            toast.success("Branch created successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to create branch");
        },
    });
}

// Update Branch Mutation
export function useUpdateBranch() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) =>
            branchService.update(id, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: branchKeys.detail(variables.id) });
            queryClient.invalidateQueries({ queryKey: branchKeys.lists() });
            toast.success("Branch updated successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to update branch");
        },
    });
}

// Delete Branch Mutation
export function useDeleteBranch() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => branchService.update(id, { isActive: false }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: branchKeys.lists() });
            toast.success("Branch deleted successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to delete branch");
        },
    });
}
