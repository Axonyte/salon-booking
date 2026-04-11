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
        icon: <UserCircle size={24} />,
        name: "Customers",
        path: "/customers",
        permission: "customers",
    },
    {
        icon: <Scissors size={24} />,
        name: "Barbers",
        path: "/barbers",
        permission: "barbers",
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
        permission: "branch_admins",
    },
    {
        icon: <ShieldCheck size={24} />,
        name: "Employees",
        path: "/employees",
        permission: "super_admins",
    },
    {
        icon: <Calendar size={24} />,
        name: "Bookings",
        path: "/bookings",
        permission: "bookings",
    },
    {
        icon: <FileText size={24} />,
        name: "Invoices",
        path: "/invoices",
        permission: "invoices",
    },
    {
        icon: <BarChart3 size={24} />,
        name: "Reports",
        path: "/reports",
        permission: "reports",
    },
    {
        icon: <Coins size={24} />,
        name: "Amount display",
        path: "/amount-display",
    },
    {
        icon: <UserCircle size={24} />,
        name: "My Profile",
        path: "/profile",
    },
];

export const getBranchNavItems = (branchId: string, branchName: string): NavItem[] => [
    { name: "Dashboard", path: `/branch/${branchId}`, exact: true, icon: <LayoutDashboard size={20} />, permission: "branch_management" },
    { name: "Branch Profile", path: `/branch/${branchId}/branch/info`, icon: <Building2 size={20} />, permission: "branch_management" },
    { name: "Barbers", path: `/branch/${branchId}/barbers`, icon: <Scissors size={20} />, permission: "branch_management" },
    { name: "Services", path: `/branch/${branchId}/services`, icon: <Scissors size={20} />, permission: "branch_management" },
    { name: "Packages", path: `/branch/${branchId}/packages`, icon: <Package size={20} />, permission: "branch_management" },
    {
        name: "Bookings",
        icon: <Calendar size={20} />,
        permission: "branch_management",
        subItems: [
            { name: "Booking Board", path: `/branch/${branchId}/bookings/board`, icon: <Calendar size={18} />, permission: "branch_management" },
            { name: "Booking History", path: `/branch/${branchId}/bookings`, exact: true, icon: <History size={18} />, permission: "branch_management" },
        ]
    },
    { name: "Gallery", path: `/branch/${branchId}/gallery`, icon: <Image size={20} />, permission: "branch_management" },
    { name: "Invoices", path: `/branch/${branchId}/invoices`, icon: <FileText size={20} />, permission: "branch_management" },
    { name: "Reports", path: `/branch/${branchId}/reports`, icon: <BarChart3 size={20} />, permission: "branch_management" },
    { name: "Amount display", path: "/amount-display", icon: <Coins size={20} />, permission: "branch_management" },
    { name: "Settings", path: `/branch/${branchId}/settings`, icon: <Settings size={20} />, permission: "branch_management" },
    { name: "Notifications", path: `/branch/${branchId}/notifications`, icon: <Bell size={20} /> },
];
