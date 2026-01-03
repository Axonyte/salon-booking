"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { galleryService, GalleryItem } from "@/services/gallery.service";
import { toast } from "react-hot-toast";

export const useGallery = (branchId?: string) => {
    return useQuery({
        queryKey: ["gallery", branchId],
        queryFn: () => galleryService.getAll(branchId),
    });
};

export const useGalleryImage = (key: string) => {
    return useQuery({
        queryKey: ["gallery-image", key],
        queryFn: () => galleryService.getStorageSignedUrl(key),
        staleTime: 15 * 60 * 1000, // 15 minutes cache
        enabled: !!key,
    });
};

export const useAddGalleryItem = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (formData: FormData) => galleryService.upload(formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["gallery"] });
            toast.success("Image uploaded successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to upload image");
        }
    });
};

export const useDeleteGalleryItem = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => galleryService.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["gallery"] });
            toast.success("Image removed from gallery");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to delete image");
        }
    });
};
