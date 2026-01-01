import React from "react";
import {
    GridIcon,
    PieChartIcon,
    UserIcon,
    UserCircleIcon
} from "../../icons/index";
import { NavItem } from "./types";
import {
    Building2,
    Calendar,
    Scissors,
    Package,
    LayoutDashboard,
    Image,
    FileText,
    Bell,
    Settings,
    BarChart3,
    History
} from "lucide-react";

export const mainNavItems: NavItem[] = [
    {
        icon: <GridIcon />,
        name: "Dashboard",
        path: "/",
        permission: "dashboard",
    },
    {
        icon: <PieChartIcon />,
        name: "Branches",
        path: "/branches",
        permission: "branches",
    },
    {
        icon: (
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <circle cx="6" cy="6" r="3" />
                <path d="M8.12 8.12 12 12" />
                <path d="M20 4 8.12 15.88" />
                <circle cx="6" cy="18" r="3" />
                <path d="M14.8 14.8 20 20" />
            </svg>
        ),
        name: "Services",
        path: "/services",
        permission: "services",
    },
    {
        icon: (
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="m7.5 4.27 9 5.15" />
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                <path d="m3.3 7 8.7 5 8.7-5" />
                <path d="M12 22V12" />
            </svg>
        ),
        name: "Packages",
        path: "/packages",
        permission: "packages",
    },
    {
        icon: <UserIcon />,
        name: "Branch Admins",
        path: "/branch-admins",
        permission: "admins",
    },
    {
        icon: (
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                <path d="m9 12 2 2 4-4" />
            </svg>
        ),
        name: "Super Admins",
        path: "/super-admins",
        permission: "super_admins",
    },
    {
        icon: <UserCircleIcon />,
        name: "My Profile",
        path: "/profile",
    },
];

export const getBranchNavItems = (branchId: string, branchName: string): NavItem[] => [
    {
        name: branchName,
        icon: <Building2 size={24} />,
        subItems: [
            { name: "Dashboard", path: `/branch/${branchId}`, permission: "dashboard", icon: <LayoutDashboard size={18} /> },
            { name: "Branch Profile", path: `/branch/${branchId}/branch/info`, permission: "branches", icon: <Building2 size={18} /> },
            { name: "Barbers", path: `/branch/${branchId}/barbers`, permission: "barbers", icon: <Scissors size={18} /> },
            { name: "Services", path: `/branch/${branchId}/services`, permission: "services", icon: <Scissors size={18} /> },
            { name: "Packages", path: `/branch/${branchId}/packages`, permission: "packages", icon: <Package size={18} /> },
            { name: "Bookings Board", path: `/branch/${branchId}/bookings/board`, permission: "bookings", icon: <Calendar size={18} /> },
            { name: "Bookings History", path: `/branch/${branchId}/bookings`, permission: "bookings", icon: <History size={18} /> },
            { name: "Gallery", path: `/branch/${branchId}/gallery`, permission: "gallery", icon: <Image size={18} /> },
            { name: "Invoices", path: `/branch/${branchId}/invoices`, permission: "invoices", icon: <FileText size={18} /> },
            { name: "Reports", path: `/branch/${branchId}/reports`, permission: "reports", icon: <BarChart3 size={18} /> },
            { name: "Settings", path: `/branch/${branchId}/settings`, permission: "settings", icon: <Settings size={18} /> },
            { name: "Notifications", path: `/branch/${branchId}/notifications`, permission: "notifications", icon: <Bell size={18} /> },
        ],
    },
];
