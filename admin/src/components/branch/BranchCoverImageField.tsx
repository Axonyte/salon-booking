"use client";

import React, { useEffect, useState, useRef } from "react";
import { MapPin, Camera, Loader2 } from "lucide-react";
import { galleryService } from "@/services/gallery.service";

type BranchCoverImageFieldProps = {
    /** Full form row with label; "card" is only the avatar-sized preview (e.g. network branch profile). */
    variant?: "form" | "card";
    coverImageKey?: string | null;
    canEdit: boolean;
    isUploading?: boolean;
    onPickFile?: (file: File) => void;
};

export default function BranchCoverImageField({
    variant = "form",
    coverImageKey,
    canEdit,
    isUploading,
    onPickFile,
}: BranchCoverImageFieldProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        if (!coverImageKey) {
            setPreviewUrl(null);
            return;
        }
        galleryService
            .getStorageSignedUrl(coverImageKey)
            .then((url) => {
                if (!cancelled) setPreviewUrl(url);
            })
            .catch(() => {
                if (!cancelled) setPreviewUrl(null);
            });
        return () => {
            cancelled = true;
        };
    }, [coverImageKey]);

    const previewBox = (
        <div
            className={
                variant === "card"
                    ? "relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border-4 border-white bg-brand-500 text-white shadow-2xl shadow-brand-500/40 mx-auto mb-2 dark:border-gray-800"
                    : "relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-4 border-white bg-brand-500 text-white shadow-2xl shadow-brand-500/40 dark:border-gray-800"
            }
        >
            {previewUrl ? (
                <img src={previewUrl} alt="" className="h-full w-full object-cover" />
            ) : (
                <MapPin size={40} />
            )}
            {isUploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <Loader2 className="h-8 w-8 animate-spin text-white" />
                </div>
            )}
        </div>
    );

    if (variant === "card") {
        return previewBox;
    }

    return (
        <div className="md:col-span-2 flex flex-col gap-4">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-0 ml-1">
                Branch image
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-6">
                {previewBox}
                {canEdit && onPickFile && (
                    <>
                        <input
                            ref={inputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) onPickFile(file);
                                e.target.value = "";
                            }}
                        />
                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            disabled={isUploading}
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                        >
                            <Camera size={18} />
                            {previewUrl ? "Change image" : "Upload image"}
                        </button>
                    </>
                )}
            </div>
            <p className="text-[10px] text-gray-400 italic ml-1 max-w-lg">
                Matches the branch profile card. Use a square image for best results.
            </p>
        </div>
    );
}
