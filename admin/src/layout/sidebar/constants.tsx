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
    UserCircle,
    Coins,
} from "lucide-react";

export const mainNavItems: NavItem[] = [
    {
        icon: <LayoutDashboard size={24} />,
        name: "sidebar.dashboard",
        path: "/",
        exact: true,
        permission: "dashboard",
    },
    {
        icon: <Building2 size={24} />,
        name: "sidebar.branches",
        path: "/branches",
        permission: "branches",
    },
    {
        icon: <UserCircle size={24} />,
        name: "sidebar.customers",
        path: "/customers",
        permission: "customers",
    },
    {
        icon: <Scissors size={24} />,
        name: "sidebar.barbers",
        path: "/barbers",
        permission: "barbers",
    },
    {
        icon: <Scissors size={24} />,
        name: "sidebar.services",
        path: "/services",
        permission: "services",
    },
    {
        icon: <Package size={24} />,
        name: "sidebar.packages",
        path: "/packages",
        permission: "packages",
    },
    {
        icon: <Users size={24} />,
        name: "sidebar.branchAdmins",
        path: "/branch-admins",
        permission: "branch_admins",
    },
    {
        icon: <ShieldCheck size={24} />,
        name: "sidebar.employees",
        path: "/employees",
        permission: "super_admins",
    },
    {
        icon: <Calendar size={24} />,
        name: "sidebar.bookings",
        path: "/bookings",
        permission: "bookings",
    },
    {
        icon: <FileText size={24} />,
        name: "sidebar.invoices",
        path: "/invoices",
        permission: "invoices",
    },
    {
        icon: <BarChart3 size={24} />,
        name: "sidebar.reports",
        path: "/reports",
        permission: "reports",
    },
    {
        icon: <Coins size={24} />,
        name: "sidebar.amountDisplay",
        path: "/amount-display",
    },
    {
        icon: <UserCircle size={24} />,
        name: "sidebar.myProfile",
        path: "/profile",
    },
];

export const getBranchNavItems = (branchId: string, branchName: string): NavItem[] => [
    { name: "sidebar.dashboard", path: `/branch/${branchId}`, exact: true, icon: <LayoutDashboard size={20} />, permission: "branch_management" },
    { name: "sidebar.branchProfile", path: `/branch/${branchId}/branch/info`, icon: <Building2 size={20} />, permission: "branch_management" },
    { name: "sidebar.barbers", path: `/branch/${branchId}/barbers`, icon: <Scissors size={20} />, permission: "branch_management" },
    { name: "sidebar.services", path: `/branch/${branchId}/services`, icon: <Scissors size={20} />, permission: "branch_management" },
    { name: "sidebar.packages", path: `/branch/${branchId}/packages`, icon: <Package size={20} />, permission: "branch_management" },
    {
        name: "sidebar.bookings",
        icon: <Calendar size={20} />,
        permission: "branch_management",
        subItems: [
            { name: "sidebar.bookingBoard", path: `/branch/${branchId}/bookings/board`, icon: <Calendar size={18} />, permission: "branch_management" },
            { name: "sidebar.bookingHistory", path: `/branch/${branchId}/bookings`, exact: true, icon: <History size={18} />, permission: "branch_management" },
        ]
    },
    { name: "sidebar.gallery", path: `/branch/${branchId}/gallery`, icon: <Image size={20} />, permission: "branch_management" },
    { name: "sidebar.invoices", path: `/branch/${branchId}/invoices`, icon: <FileText size={20} />, permission: "branch_management" },
    { name: "sidebar.amountDisplay", path: "/amount-display", icon: <Coins size={20} />, permission: "branch_management" },
    { name: "sidebar.settings", path: `/branch/${branchId}/settings`, icon: <Settings size={20} />, permission: "branch_management" },
    { name: "sidebar.notifications", path: `/branch/${branchId}/notifications`, icon: <Bell size={20} /> },
];
