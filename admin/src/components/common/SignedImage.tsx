"use client";

import React from "react";
import { useGalleryImage } from "@/hooks/api/useGalleryQueries";
import Image, { ImageProps } from "next/image";
import { ImageIcon } from "lucide-react";

interface SignedImageProps extends Omit<ImageProps, "src"> {
    src?: string | null;
    fallbackIcon?: React.ReactNode;
}

export default function SignedImage({
    src,
    alt,
    fallbackIcon,
    ...props
}: SignedImageProps) {
    const isS3Key = !!(src && !src.startsWith("http") && !src.startsWith("data:"));
    const { data: signedUrl, isLoading } = useGalleryImage(isS3Key && src ? src : "");

    const imageUrl = isS3Key ? signedUrl : src;

    if (isLoading && isS3Key) {
        return (
            <div className="w-full h-full bg-gray-100 animate-pulse dark:bg-gray-800 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!imageUrl) {
        return (
            <div className="w-full h-full bg-gray-50 flex items-center justify-center text-gray-300 dark:bg-white/5">
                {fallbackIcon || <ImageIcon size={24} />}
            </div>
        );
    }

    return (
        <Image
            {...props}
            src={imageUrl}
            alt={alt || "Image"}
            unoptimized={isS3Key} // Usually needed for signed URLs if they are from a different domain and not configured in next.config
        />
    );
}
