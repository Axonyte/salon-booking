"use client";
import React from "react";
import Image from "next/image";
import { useGalleryImage } from "@/hooks/api/useGalleryQueries";

interface UserAvatarProps {
    name?: string;
    avatarKey?: string;
    size?: number;
    className?: string;
}

export default function UserAvatar({ name, avatarKey, size = 44, className = "" }: UserAvatarProps) {
    // Only fetch signed URL if avatarKey exists and is not already a URL
    const shouldFetch = avatarKey && !avatarKey.startsWith('http') && !avatarKey.startsWith('data:');
    const { data: signedUrl, isLoading } = useGalleryImage(shouldFetch ? avatarKey : '');

    const initials = name
        ? name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
        : "U";

    // Determine the actual URL to use
    const avatarUrl = shouldFetch ? signedUrl : avatarKey;

    if (isLoading && shouldFetch) {
        return (
            <div
                className={`rounded-full bg-gray-200 animate-pulse dark:bg-gray-700 ${className}`}
                style={{ width: size, height: size }}
            />
        );
    }

    if (avatarUrl) {
        return (
            <div
                className={`relative rounded-full overflow-hidden ${className}`}
                style={{ width: size, height: size }}
            >
                <Image
                    src={avatarUrl}
                    alt={name || "User"}
                    fill
                    className="object-cover"
                />
            </div>
        );
    }

    // Show initials with brand color background
    return (
        <div
            className={`flex items-center justify-center rounded-full bg-brand-500 text-white font-bold ${className}`}
            style={{ width: size, height: size, fontSize: size * 0.4 }}
        >
            {initials}
        </div>
    );
}

