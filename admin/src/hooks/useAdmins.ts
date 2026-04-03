import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { userService, User } from "@/services/user.service";
import toast from "react-hot-toast";

// Query Keys
export const adminKeys = {
    all: ["admins"] as const,
    lists: () => [...adminKeys.all, "list"] as const,
    list: (filters?: any) => [...adminKeys.lists(), filters] as const,
};

// Admins List Query
export function useAdmins() {
    return useQuery({
        queryKey: adminKeys.list(),
        queryFn: () => userService.getAllAdmins(),
    });
}

// Create Admin Mutation
export function useCreateAdmin() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: any) => {
            if (data.role === "SUPER_ADMIN") {
                return userService.createSuperAdmin(data);
            }
            return userService.createBranchAdmin(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: adminKeys.lists() });
            toast.success("Admin created successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to create admin");
        },
    });
}

// Update Admin Mutation
export function useUpdateAdmin() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, role, data }: { id: string; role: string; data: any }) => {
            if (role === "SUPER_ADMIN") {
                return userService.updateSuperAdmin(id, data);
            }
            return userService.updateBranchAdmin(id, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: adminKeys.lists() });
            toast.success("Admin information updated!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Update failed");
        },
    });
}

// Assign Admin to Branch Mutation
export function useAssignAdmin() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ adminId, branchId }: { adminId: string; branchId: string | null }) =>
            userService.updateBranchAdmin(adminId, { branchId }),
        onMutate: async ({ adminId, branchId }) => {
            // Cancel outgoing refetches
            await queryClient.cancelQueries({ queryKey: adminKeys.lists() });

            // Snapshot previous value
            const previousAdmins = queryClient.getQueryData<User[]>(adminKeys.list());

            // Optimistically update
            if (previousAdmins) {
                queryClient.setQueryData<User[]>(
                    adminKeys.list(),
                    previousAdmins.map((admin) =>
                        admin.id === adminId
                            ? { ...admin, branchId }
                            : admin
                    )
                );
            }

            return { previousAdmins };
        },
        onError: (err, variables, context) => {
            // Rollback on error
            if (context?.previousAdmins) {
                queryClient.setQueryData(adminKeys.list(), context.previousAdmins);
            }
            toast.error("Failed to assign admin");
        },
        onSuccess: (_, variables) => {
            toast.success(
                variables.branchId
                    ? "Administrator assigned to branch!"
                    : "Administrator removed from branch!"
            );
        },
        onSettled: () => {
            // Refetch after mutation
            queryClient.invalidateQueries({ queryKey: adminKeys.lists() });
        },
    });
}

// Delete Admin Mutation
export function useDeleteAdmin() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => userService.deleteUser(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: adminKeys.lists() });
            toast.success("Admin deleted successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Delete failed");
        },
    });
}
