import React from "react";

export type NavItem = {
    name: string;
    icon: React.ReactNode;
    path?: string;
    subItems?: {
        name: string;
        path: string;
        pro?: boolean;
        new?: boolean;
        permission?: string;
        icon?: React.ReactNode;
    }[];
    permission?: string;
};

export type OpenSubmenu = {
    type: "main" | "others" | "branch";
    index: number;
} | null;
