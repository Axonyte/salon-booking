"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { galleryService } from "@/services/gallery.service";

export const useGallery = () => {
    return useQuery({
        queryKey: ["gallery"],
        queryFn: () => galleryService.getGallery(),
    });
};

export const useGalleryImage = (key: string) => {
    return useQuery({
        queryKey: ["gallery-image", key],
        queryFn: () => galleryService.getSignedUrl(key),
        staleTime: 15 * 60 * 1000, // 15 minutes cache
        enabled: !!key,
    });
};

export const useUploadPhoto = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (formData: FormData) => galleryService.uploadPhoto(formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["gallery"] });
            toast.success("Photo uploaded successfully!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to upload photo.");
        }
    });
};

export const useDeletePhoto = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => galleryService.deletePhoto(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["gallery"] });
            toast.success("Photo deleted.");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to delete photo.");
        }
    });
};
