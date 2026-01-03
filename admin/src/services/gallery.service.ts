import axiosInstance from "@/api/axios";

export interface GalleryItem {
    id: string;
    branchId: string;
    imageKey: string;
    order: number;
    createdAt: string;
}

export interface SignedUrlResponse {
    url: string;
}

class GalleryService {
    async getAll(branchId?: string): Promise<GalleryItem[]> {
        const params = branchId ? { branchId } : {};
        const response = await axiosInstance.get<GalleryItem[]>("/super-admin/gallery", { params });
        return response.data;
    }



    async getStorageSignedUrl(key: string): Promise<string> {
        const response = await axiosInstance.post<{ url: string }>(`/super-admin/storage/signed-url`, { key });
        return response.data.url;
    }

    async upload(formData: FormData): Promise<GalleryItem> {
        const response = await axiosInstance.post<GalleryItem>("/super-admin/gallery", formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    }

    async delete(id: string): Promise<void> {
        await axiosInstance.delete(`/super-admin/gallery/${id}`);
    }
}

export const galleryService = new GalleryService();
export default galleryService;
