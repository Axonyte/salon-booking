"use client";
import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { PlusIcon, TrashBinIcon, EyeIcon } from "@/icons";
import Image from "next/image";

export default function Gallery() {
    const images = [
        { id: 1, src: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=500", title: "Modern Fade", visible: true },
        { id: 2, src: "https://images.unsplash.com/photo-1599351431247-f579338af7d2?q=80&w=500", title: "Beard Trim", visible: true },
        { id: 3, src: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=500", title: "Classic Cut", visible: false },
        { id: 4, src: "https://images.unsplash.com/photo-1621605815841-2dddbaa20b2a?q=80&w=500", title: "Hair Styling", visible: true },
    ];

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
                {images.map((img) => (
                    <div key={img.id} className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                        <div className="aspect-[4/3] relative overflow-hidden">
                            <img
                                src={img.src}
                                alt={img.title}
                                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button className="p-2 bg-white/90 rounded-full text-red-500 shadow-sm hover:bg-red-50">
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
                                        <input type="checkbox" className="sr-only peer" defaultChecked={img.visible} />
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
