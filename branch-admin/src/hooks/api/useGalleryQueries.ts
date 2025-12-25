import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiDelay } from "@/api/mockData";
import toast from "react-hot-toast";

// Mock Gallery Data
const GALLERY_DATA = [
    { id: 1, src: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=500", title: "Modern Fade", visible: true },
    { id: 2, src: "https://images.unsplash.com/photo-1599351431247-f579338af7d2?q=80&w=500", title: "Beard Trim", visible: true },
    { id: 3, src: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=500", title: "Classic Cut", visible: false },
    { id: 4, src: "https://images.unsplash.com/photo-1621605815841-2dddbaa20b2a?q=80&w=500", title: "Hair Styling", visible: true },
];

export const useGallery = () => {
    return useQuery({
        queryKey: ["gallery"],
        queryFn: async () => {
            await apiDelay(1000);
            return GALLERY_DATA;
        },
    });
};

export const useUploadPhoto = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newPhoto: any) => {
            await apiDelay(1500);
            return { id: Math.random(), ...newPhoto };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["gallery"] });
            toast.success("Photo uploaded successfully!");
        },
        onError: () => {
            toast.error("Failed to upload photo.");
        }
    });
};

export const useDeletePhoto = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            await apiDelay(800);
            return id;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["gallery"] });
            toast.success("Photo deleted.");
        }
    });
};

export const useTogglePhotoVisibility = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, visible }: { id: number, visible: boolean }) => {
            await apiDelay(500);
            return { id, visible };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["gallery"] });
            toast.success("Visibility updated.");
        }
    });
};
