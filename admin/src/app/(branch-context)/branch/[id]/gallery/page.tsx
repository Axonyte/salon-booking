"use client";

import React, { useState, useRef } from "react";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { PlusIcon, TrashBinIcon } from "@/icons";
import { useGallery, useDeleteGalleryItem, useAddGalleryItem, useGalleryImage } from "@/hooks/api/useGalleryQueries";
import CardSkeleton from "@/components/ui/skeleton/CardSkeleton";
import { useParams } from "next/navigation";
import { useBranch } from "@/hooks/useBranches";
import Button from "@/components/ui/button/Button";
import { useI18n } from "@/i18n/I18nProvider";

function GalleryItemCard({ item }: { item: any }) {
    const { data: signedUrl, isLoading } = useGalleryImage(item.imageKey);
    const { mutate: deleteItem, isPending: isDeleting } = useDeleteGalleryItem();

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
                        alt={item.title || "Gallery image"}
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
    const params = useParams();
    const branchId = params.id as string;
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";
    const { data: items, isLoading, isError } = useGallery(branchId);
    const { mutate: uploadPhoto, isPending: isUploading } = useAddGalleryItem();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { t } = useI18n();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("branchId", branchId);
            uploadPhoto(formData);
            // Clear input
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6 max-w-[1600px] mx-auto">
                <div className="h-10 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => <CardSkeleton key={i} />)}
                </div>
            </div>
        );
    }

    if (isError) {
        return <div className="p-10 text-center text-red-500">{t("branchGallery.loadError")}</div>;
    }

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto">
            <PageBreadcrumb
                pageTitle={t("branchGallery.title")}
                subtitle={t("branchGallery.subtitle")}
                items={[branchHomeSegment(branchId, branchName)]}
                actions={
                    <>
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
                        >
                            <PlusIcon className="mr-2" />
                            {t("branchGallery.uploadNewPhoto")}
                        </Button>
                    </>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {items?.map((item: any) => (
                    <GalleryItemCard key={item.id} item={item} />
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
                        {isUploading ? t("branchGallery.uploading") : t("branchGallery.addMorePhotos")}
                    </p>
                </div>
            </div>
        </div>
    );
}
