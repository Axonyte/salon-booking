import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { branchService, Branch } from "@/services/branch.service";
import { BRANCH_INFO, WORKING_HOURS, apiDelay } from "@/api/mockData";

// ========== New API-Based Hooks ==========
export const useBranches = () => {
    return useQuery({
        queryKey: ["branches"],
        queryFn: () => branchService.getAll(),
    });
};

export const useBranchInfo = (id?: string) => {
    return useQuery({
        queryKey: ["branch", id],
        queryFn: () => id ? branchService.getById(id) : Promise.reject("No ID provided"),
        enabled: !!id,
    });
};

export const useCreateBranch = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: Partial<Branch>) => branchService.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["branches"] });
            toast.success("Branch created successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to create branch");
        }
    });
};

export const useUpdateBranch = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Branch> }) =>
            branchService.update(id, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ["branches"] });
            queryClient.invalidateQueries({ queryKey: ["branch", variables.id] });
            toast.success("Branch updated successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to update branch");
        }
    });
};

export const useDeleteBranch = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => branchService.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["branches"] });
            toast.success("Branch deleted successfully!");
        },
    });
};

// ========== Legacy Mock-Based Hooks (for branch/info and branch/hours pages) ==========
export const useWorkingHours = () => {
    return useQuery({
        queryKey: ["branch", "hours"],
        queryFn: async () => {
            await apiDelay();
            return WORKING_HOURS;
        },
    });
};

// For Branch Admin's own branch info (legacy mock)
export const useBranchAdminInfo = () => {
    return useQuery({
        queryKey: ["branch", "info"],
        queryFn: async () => {
            await apiDelay();
            return BRANCH_INFO;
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
