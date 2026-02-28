"use client";

import React from "react";
import Image from "next/image";
import { UserCircleIcon } from "@/icons";
import { useGalleryImage } from "@/hooks/api/useGalleryQueries";

interface BarberAvatarProps {
    avatar?: string; // S3 Key or URL
    name: string;
    size?: "sm" | "md" | "lg" | "xl";
    className?: string;
    status?: "active" | "inactive";
}

const sizeMap = {
    sm: "h-10 w-10",
    md: "h-20 w-20",
    lg: "h-32 w-32",
    xl: "h-40 w-40",
};

const iconSizeMap = {
    sm: "w-6 h-6",
    md: "w-12 h-12",
    lg: "w-20 h-20",
    xl: "w-24 h-24",
};

const statusSizeMap = {
    sm: "h-2.5 w-2.5 border border-white",
    md: "h-4 w-4 border-2 border-white",
    lg: "h-5 w-5 border-4 border-white",
    xl: "h-6 w-6 border-4 border-white",
};

const BarberAvatar: React.FC<BarberAvatarProps> = ({
    avatar,
    name,
    size = "md",
    className = "",
    status,
}) => {
    // If it's already a URL (e.g. starts with http), use it directly
    const isUrl = avatar?.startsWith("http");
    const { data: signedUrl, isLoading } = useGalleryImage(avatar && !isUrl ? avatar : "");

    const displayUrl = isUrl ? avatar : signedUrl;

    return (
        <div className={`relative ${sizeMap[size]} ${className}`}>
            <div className={`w-full h-full rounded-full bg-brand-50 flex items-center justify-center text-brand-500 overflow-hidden shadow-sm dark:border-gray-800 dark:bg-gray-800 flex-shrink-0 p-0 leading-none ${size === 'lg' ? 'border-4 border-white' : size === 'md' ? 'border-2 border-white' : 'border-2 border-white'}`}>
                {isLoading ? (
                    <div className="w-full h-full bg-gray-200 animate-pulse dark:bg-gray-700" />
                ) : displayUrl ? (
                    <img
                        src={displayUrl}
                        alt={name}
                        className="w-full h-full object-cover block m-0"
                    />
                ) : (
                    <UserCircleIcon className={`${iconSizeMap[size]} block m-0`} />
                )}
            </div>

            {status && (
                <span className={`absolute bottom-1 right-1 rounded-full dark:border-gray-800 ${statusSizeMap[size]} ${status === "active" ? "bg-green-500" : "bg-gray-400"
                    }`}></span>
            )}
        </div>
    );
};

export default BarberAvatar;
