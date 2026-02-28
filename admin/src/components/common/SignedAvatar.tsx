"use client";

import React from "react";
import { UserCircle } from "lucide-react";
import { useGalleryImage } from "@/hooks/api/useGalleryQueries";
import Image from "next/image";

interface SignedAvatarProps {
    avatar?: string | null;
    name?: string;
    size?: "xs" | "sm" | "md" | "lg" | "xl";
    className?: string;
    status?: string;
    showStatus?: boolean;
    useNextImage?: boolean;
}

const sizeClasses = {
    xs: "h-8 w-8 text-xs",
    sm: "h-10 w-10 text-sm",
    md: "h-16 w-16 text-base",
    lg: "h-32 w-32 text-2xl",
    xl: "h-40 w-40 text-3xl",
};

const iconSizes = {
    xs: 16,
    sm: 20,
    md: 32,
    lg: 64,
    xl: 80,
};

export default function SignedAvatar({
    avatar,
    name = "User",
    size = "md",
    className = "",
    status,
    showStatus = false,
    useNextImage = false,
}: SignedAvatarProps) {
    const isS3Key = avatar && !avatar.startsWith("http") && !avatar.startsWith("data:");
    const { data: signedUrl, isLoading } = useGalleryImage(isS3Key && avatar ? avatar : "");

    const imageUrl = isS3Key ? signedUrl : avatar;
    const initials = name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

    const containerClasses = `relative flex-shrink-0 ${sizeClasses[size]} ${className}`;

    if (isLoading && isS3Key) {
        return (
            <div className={`${containerClasses} rounded-full bg-gray-100 animate-pulse dark:bg-gray-800 flex items-center justify-center`}>
                <div className="w-1/2 h-1/2 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className={containerClasses}>
            <div className={`h-full w-full rounded-full bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center text-brand-500 overflow-hidden border border-gray-100 dark:border-gray-800 shadow-sm font-bold`}>
                {imageUrl ? (
                    useNextImage ? (
                        <Image
                            src={imageUrl}
                            alt={name}
                            width={200}
                            height={200}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <img src={imageUrl} alt={name} className="h-full w-full object-cover" />
                    )
                ) : name ? (
                    <span>{initials}</span>
                ) : (
                    <UserCircle size={iconSizes[size]} />
                )}
            </div>

            {showStatus && status && (
                <span
                    className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white dark:border-gray-900 ${status === "active" ? "bg-green-500" : "bg-gray-400"
                        }`}
                ></span>
            )}
        </div>
    );
}
