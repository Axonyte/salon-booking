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
    History,
    Users,
    ShieldCheck,
    UserCircle
} from "lucide-react";

export const mainNavItems: NavItem[] = [
    {
        icon: <LayoutDashboard size={24} />,
        name: "Dashboard",
        path: "/",
        exact: true,
        permission: "dashboard",
    },
    {
        icon: <Building2 size={24} />,
        name: "Branches",
        path: "/branches",
        permission: "branches",
    },
    {
        icon: <Scissors size={24} />,
        name: "Services",
        path: "/services",
        permission: "services",
    },
    {
        icon: <Package size={24} />,
        name: "Packages",
        path: "/packages",
        permission: "packages",
    },
    {
        icon: <Users size={24} />,
        name: "Branch Admins",
        path: "/branch-admins",
        permission: "admins",
    },
    {
        icon: <ShieldCheck size={24} />,
        name: "Super Admins",
        path: "/super-admins",
        permission: "super_admins",
    },
    {
        icon: <UserCircle size={24} />,
        name: "My Profile",
        path: "/profile",
    },
];

export const getBranchNavItems = (branchId: string, branchName: string): NavItem[] => [
    { name: "Dashboard", path: `/branch/${branchId}`, exact: true, permission: "dashboard", icon: <LayoutDashboard size={20} /> },
    { name: "Branch Profile", path: `/branch/${branchId}/branch/info`, permission: "branches", icon: <Building2 size={20} /> },
    { name: "Barbers", path: `/branch/${branchId}/barbers`, permission: "barbers", icon: <Scissors size={20} /> },
    { name: "Services", path: `/branch/${branchId}/services`, permission: "services", icon: <Scissors size={20} /> },
    { name: "Packages", path: `/branch/${branchId}/packages`, permission: "packages", icon: <Package size={20} /> },
    {
        name: "Bookings",
        icon: <Calendar size={20} />,
        permission: "bookings",
        subItems: [
            { name: "Booking Board", path: `/branch/${branchId}/bookings/board`, permission: "bookings", icon: <Calendar size={18} /> },
            { name: "Booking History", path: `/branch/${branchId}/bookings`, exact: true, permission: "bookings", icon: <History size={18} /> },
        ]
    },
    { name: "Gallery", path: `/branch/${branchId}/gallery`, permission: "gallery", icon: <Image size={20} /> },
    { name: "Invoices", path: `/branch/${branchId}/invoices`, permission: "invoices", icon: <FileText size={20} /> },
    { name: "Reports", path: `/branch/${branchId}/reports`, permission: "reports", icon: <BarChart3 size={20} /> },
    { name: "Settings", path: `/branch/${branchId}/settings`, permission: "settings", icon: <Settings size={20} /> },
    { name: "Notifications", path: `/branch/${branchId}/notifications`, permission: "notifications", icon: <Bell size={20} /> },
];
