"use client";

import React, { useRef } from "react";
import { PlusIcon, TrashBinIcon } from "@/icons";
import { useGallery, useDeletePhoto, useUploadPhoto, useGalleryImage } from "@/hooks/api/useGalleryQueries";
import CardSkeleton from "@/components/ui/skeleton/CardSkeleton";
import Button from "@/components/ui/button/Button";

function GalleryItemCard({ item }: { item: any }) {
    const { data: signedUrl, isLoading } = useGalleryImage(item.imageKey);
    const { mutate: deleteItem, isPending: isDeleting } = useDeletePhoto();

    return (
        <div className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="aspect-[4/3] relative overflow-hidden bg-gray-100 dark:bg-gray-800">
                {isLoading ? (
                    <div className="w-full h-full animate-pulse flex items-center justify-center">
                        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <img
                        src={signedUrl}
                        alt="Gallery image"
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                    />
                )}
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => deleteItem(item.id)}
                        disabled={isDeleting}
                        className="p-2 bg-white/90 rounded-full text-red-500 shadow-sm hover:bg-red-50 disabled:opacity-50"
                    >
                        <TrashBinIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Gallery() {
    const { data: images, isLoading, isError } = useGallery();
    const { mutate: uploadPhoto, isPending: isUploading } = useUploadPhoto();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("order", "0");
            uploadPhoto(formData);
            // Clear input
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="h-10 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
                </div>
            </div>
        );
    }

    if (isError) {
        return <div className="p-10 text-center text-red-500">Error loading gallery. Please try again.</div>;
    }

    return (
        <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">Gallery</h2>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Showcase your branch's best work in the customer app</p>
                </div>
                <div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                    <Button
                        onClick={() => fileInputRef.current?.click()}
                        loading={isUploading}
                        className="text-xs sm:text-sm"
                    >
                        <PlusIcon className="mr-2" />
                        <span className="hidden sm:inline">Upload New Photo</span>
                        <span className="sm:hidden">Upload</span>
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {images?.map((img) => (
                    <GalleryItemCard key={img.id} item={img} />
                ))}

                {/* Upload Placeholder */}
                <div
                    onClick={() => !isUploading && fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-8 bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer dark:border-gray-800 dark:bg-white/5 min-h-[200px]"
                >
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 dark:bg-gray-800">
                        {isUploading ? (
                            <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                            <PlusIcon className="w-6 h-6 text-gray-400" />
                        )}
                    </div>
                    <p className="text-sm font-medium text-gray-500">
                        {isUploading ? "Uploading..." : "Add More Photos"}
                    </p>
                </div>
            </div>
        </div>
    );
}
