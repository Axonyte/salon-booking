"use client";

import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { PlusIcon, TrashBinIcon, EyeIcon } from "@/icons";
import { useGallery, useDeletePhoto, useTogglePhotoVisibility } from "@/hooks/api/useGalleryQueries";
import CardSkeleton from "@/components/ui/skeleton/CardSkeleton";

export default function Gallery() {
    const { data: images, isLoading, isError } = useGallery();
    const { mutate: deletePhoto } = useDeletePhoto();
    const { mutate: toggleVisibility } = useTogglePhotoVisibility();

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
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Gallery</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Showcase your branch's best work in the customer app</p>
                </div>
                <button className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 transition-colors">
                    <PlusIcon />
                    Upload New Photo
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {images?.map((img) => (
                    <div key={img.id} className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                        <div className="aspect-[4/3] relative overflow-hidden">
                            <img
                                src={img.src}
                                alt={img.title}
                                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => deletePhoto(img.id)}
                                    className="p-2 bg-white/90 rounded-full text-red-500 shadow-sm hover:bg-red-50"
                                >
                                    <TrashBinIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <div className="p-4">
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="text-sm font-bold text-gray-800 dark:text-white">{img.title}</h3>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${img.visible ? "bg-green-50 text-green-600" : "bg-gray-100 text-gray-400"
                                    }`}>
                                    {img.visible ? "Visible" : "Hidden"}
                                </span>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
                                <button className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-brand-500">
                                    <EyeIcon className="w-4 h-4" /> Preview
                                </button>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <span className="text-xs text-gray-400">Show in App</span>
                                    <div className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={img.visible}
                                            onChange={(e) => toggleVisibility({ id: img.id, visible: e.target.checked })}
                                        />
                                        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-500"></div>
                                    </div>
                                </label>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Placeholder for Upload */}
                <div className="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-8 bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer dark:border-gray-800 dark:bg-white/5">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-3">
                        <PlusIcon className="w-6 h-6 text-gray-400" />
                    </div>
                    <p className="text-sm font-medium text-gray-500">Add More Photos</p>
                </div>
            </div>
        </div>
    );
}
