import axiosInstance from "@/api/axios";

export interface GalleryImage {
    id: string;
    _id?: string;
    imageKey: string;
    src?: string;
    order: number;
    branchId: string;
    createdAt?: string;
}

class GalleryService {
    async getGallery(): Promise<GalleryImage[]> {
        const response = await axiosInstance.get<GalleryImage[]>("/branch-admin/gallery");
        return (response.data || []).map(item => ({
            ...item,
            id: item.id || item._id || ''
        }));
    }

    async getSignedUrl(key: string): Promise<string> {
        const response = await axiosInstance.post<{ url: string }>("/branch-admin/storage/signed-url", { key });
        return response.data.url;
    }

    async uploadPhoto(formData: FormData): Promise<GalleryImage> {
        const response = await axiosInstance.post<GalleryImage>("/branch-admin/gallery/upload", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    }

    async deletePhoto(id: string): Promise<void> {
        await axiosInstance.delete(`/branch-admin/gallery/${id}`);
    }
}

export const galleryService = new GalleryService();
export default galleryService;
