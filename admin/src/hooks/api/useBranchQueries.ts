import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { branchService, Branch, CreateBranchRequest } from "@/services/branch.service";
import { apiDelay } from "@/api/mockData";
import { branchKeys } from "@/hooks/useBranches";

// ========== New API-Based Hooks ==========
export const useBranches = () => {
    return useQuery({
        queryKey: ["branches"],
        queryFn: async () => {
            const branches = await branchService.getAll();
            return branches.filter((branch) => branch.isActive !== false);
        },
    });
};

export const useBranchInfo = (id?: string) => {
    return useQuery({
        queryKey: ["branch", id],
        queryFn: async () => {
            if (!id) {
                throw new Error("No ID provided");
            }
            const branch = await branchService.getById(id);
            return branch.isActive === false ? null : branch;
        },
        enabled: !!id,
    });
};

export const useCreateBranch = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: Partial<Branch>) => branchService.create(data as CreateBranchRequest),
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
        mutationFn: (id: string) => branchService.update(id, { isActive: false }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["branches"] });
            toast.success("Branch deleted successfully!");
        },
    });
};

// ========== Real API-Based Hooks for Branch Admin ==========
export const useWorkingHours = (branchId?: string) => {
    return useQuery({
        queryKey: ["branch", "hours", branchId],
        queryFn: async () => {
            if (!branchId) return [];
            const branch = await branchService.getById(branchId);
            return branch.workingHours;
        },
        enabled: !!branchId,
    });
};

export const useBranchAdminInfo = (branchId?: string) => {
    return useQuery({
        queryKey: ["branch", "info", branchId],
        queryFn: async () => {
            if (!branchId) return null;
            return branchService.getById(branchId);
        },
        enabled: !!branchId,
    });
};

export const useUploadBranchCover = (branchId: string) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (file: File) => branchService.uploadCoverImage(branchId, file),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["branch", "info", branchId] });
            queryClient.invalidateQueries({ queryKey: ["branch", branchId] });
            queryClient.invalidateQueries({ queryKey: branchKeys.detail(branchId) });
            queryClient.invalidateQueries({ queryKey: branchKeys.lists() });
            toast.success("Branch image updated");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to upload image");
        },
    });
};

export const useUpdateBranchOperational = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: { name?: string; address?: string; phone?: string; mapsUrl?: string; isOpen?: boolean; workingHours?: any[] } }) =>
            branchService.updateOperational(id, data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["branch", "info", data.id] });
            queryClient.invalidateQueries({ queryKey: ["branch", "hours", data.id] });
            toast.success("Branch status updated successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to update branch status");
        }
    });
};

// Keep old names for compatibility or refactor pages to use new ones
export const useUpdateBranchInfo = useUpdateBranchOperational;
export const useUpdateWorkingHours = useUpdateBranchOperational;
