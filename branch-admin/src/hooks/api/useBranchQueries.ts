import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { branchService, Branch } from "@/services/branch.service";
import { BRANCH_INFO, WORKING_HOURS, apiDelay } from "@/api/mockData";

// ========== New API-Based Hooks ==========
export const useBranches = () => {
    return useQuery({
        queryKey: ["branches"],
        queryFn: () => branchService.getMyBranch(),
    });
};

export const useBranchInfo = () => {
    return useQuery({
        queryKey: ["branch", "my"],
        queryFn: () => branchService.getMyBranch(),
    });
};

// ========== Real API-Based Hooks for Branch Admin ==========
export const useWorkingHours = () => {
    return useQuery({
        queryKey: ["branch", "hours"],
        queryFn: async () => {
            const branch = await branchService.getMyBranch();
            return branch.workingHours;
        },
    });
};

export const useBranchAdminInfo = () => {
    return useQuery({
        queryKey: ["branch", "info"],
        queryFn: () => branchService.getMyBranch(),
    });
};

export const useUpdateBranchOperational = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: { address?: string; phone?: string; mapsUrl?: string; isOpen?: boolean; workingHours?: any[] }) =>
            branchService.updateOperational(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["branch"] });
            toast.success("Branch status updated successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to update branch status");
        }
    });
};

export const useUpdateBranchInfo = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: Partial<Branch>) =>
            branchService.updateMyBranch(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["branch"] });
            toast.success("Branch updated successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to update branch");
        }
    });
};

export const useUpdateWorkingHours = useUpdateBranchOperational;
