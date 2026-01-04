import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { packageService } from "@/services/packages.service";

export const usePackages = () => {
    return useQuery({
        queryKey: ["packages"],
        queryFn: () => packageService.getAll(),
    });
};

export const useAddPackage = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (newPackage: any) => packageService.create(newPackage),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["packages"] });
            toast.success("Package created successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to create package");
        }
    });
};

export const useTogglePackageStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) =>
            packageService.update(id, { isActive: status === 'active' }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["packages"] });
            toast.success("Package status updated.");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to update package status");
        }
    });
};
