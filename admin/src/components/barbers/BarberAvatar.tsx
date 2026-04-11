"use client";

import React from "react";
import SignedAvatar from "@/components/common/SignedAvatar";

interface BarberAvatarProps {
    avatar?: string; // S3 Key or URL
    name: string;
    size?: "sm" | "md" | "lg" | "xl";
    className?: string;
    status?: "active" | "inactive" | "on_leave";
}

const BarberAvatar: React.FC<BarberAvatarProps> = ({
    avatar,
    name,
    size = "md",
    className = "",
    status,
}) => {
    return (
        <SignedAvatar
            avatar={avatar}
            name={name}
            size={size}
            className={className}
            status={status}
            showStatus={!!status}
        />
    );
};

export default BarberAvatar;
