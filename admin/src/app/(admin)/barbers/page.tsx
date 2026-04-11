"use client";
import React from "react";
import Link from "next/link";
import { Scissors, UserCircle, MapPin, Mail, Phone, ExternalLink, Users, Search, XCircle } from "lucide-react";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Badge from "@/components/ui/badge/Badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useBarbers } from "@/hooks/api/useBarberQueries";
import { useBranches } from "@/hooks/api/useBranchQueries";
import TableSkeleton from "@/components/ui/skeleton/TableSkeleton";
import BarberAvatar from "@/components/barbers/BarberAvatar";

export default function GlobalBarbersPage() {
    const { data: barbers, isLoading: isBarbersLoading, isError } = useBarbers();
    const { data: allBranches, isLoading: isBranchesLoading } = useBranches();

    const [branchFilter, setBranchFilter] = React.useState("All Branches");
    const [statusFilter, setStatusFilter] = React.useState("All Status");
    const [searchTerm, setSearchTerm] = React.useState("");

    const isLoading = isBarbersLoading || isBranchesLoading;

    const branches = React.useMemo(() => {
        if (!allBranches) return ["All Branches"];
        return ["All Branches", ...allBranches.map((b: any) => b.name)];
    }, [allBranches]);

    const filteredBarbers = React.useMemo(() => {
        if (!barbers) return [];
        return barbers.filter((barber: any) => {
            const branchName = barber.branch?.name || 'Main Branch';
            const matchesBranch = branchFilter === "All Branches" || branchName === branchFilter;

            const rawStatus = (barber.status || '').toLowerCase();
            const barberStatusLabel = rawStatus === 'active' ? 'Active' :
                rawStatus === 'inactive' ? 'Inactive' :
                    rawStatus === 'on_leave' ? 'On Leave' : 'Active';

            const matchesStatus = statusFilter === "All Status" || barberStatusLabel === statusFilter;

            const matchesSearch = !searchTerm ||
                barber.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                barber.email?.toLowerCase().includes(searchTerm.toLowerCase());

            return matchesBranch && matchesStatus && matchesSearch;
        });
    }, [barbers, branchFilter, statusFilter, searchTerm]);

    if (isLoading) {
        return (
            <div className="space-y-6 max-w-[1600px] mx-auto pb-10 px-4 sm:px-6">
                <PageBreadcrumb
                    pageTitle="All Barbers"
                    subtitle="Manage and view professional barbers across all branches."
                />
                <div className="h-10 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                <TableSkeleton rows={5} cols={6} />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="space-y-6 max-w-[1600px] mx-auto pb-10 px-4 sm:px-6">
                <PageBreadcrumb
                    pageTitle="All Barbers"
                    subtitle="Manage and view professional barbers across all branches."
                />
                <div className="p-10 text-center text-red-500 font-bold">Error loading barbers. Please try again.</div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10 px-4 sm:px-6">
            <PageBreadcrumb
                pageTitle="All Barbers"
                subtitle={
                    searchTerm ? (
                        <span>
                            Found{" "}
                            <strong className="text-brand-500 not-italic">{filteredBarbers.length}</strong>{" "}
                            barber{filteredBarbers.length !== 1 ? "s" : ""} matching &quot;{searchTerm}&quot;
                        </span>
                    ) : (
                        "Manage and view professional barbers across all branches."
                    )
                }
                actions={
                    <button
                        type="button"
                        onClick={() => {
                            setBranchFilter("All Branches");
                            setStatusFilter("All Status");
                            setSearchTerm("");
                        }}
                        className="text-sm font-medium text-brand-500 hover:text-brand-600 px-4 py-2 bg-brand-50 rounded-lg dark:bg-brand-500/10 transition-all border border-transparent hover:border-brand-200"
                    >
                        Reset Filters
                    </button>
                }
            />

            {/* Filters Section */}
            <div className="p-6 border border-gray-200 rounded-2xl bg-white dark:bg-white/5 dark:border-gray-800 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Branch Filter */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider text-start">Branch</label>
                        <select
                            value={branchFilter}
                            onChange={(e) => setBranchFilter(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-medium"
                        >
                            {branches.map(branch => (
                                <option key={branch} value={branch}>{branch}</option>
                            ))}
                        </select>
                    </div>

                    {/* Status Filter */}
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider text-start">Status</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-medium"
                        >
                            <option>All Status</option>
                            <option>Active</option>
                            <option>Inactive</option>
                            <option>On Leave</option>
                        </select>
                    </div>

                    {/* Search Filter */}
                    <div className="sm:col-span-2 lg:col-span-1">
                        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1 tracking-wider text-start">Search</label>
                        <div className="relative group">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-500 transition-colors" size={16} />
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-10 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all font-medium"
                            />
                            {searchTerm && (
                                <button
                                    onClick={() => setSearchTerm("")}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                                >
                                    <XCircle size={14} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Barbers Table */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
                <div className="max-w-full overflow-x-auto">
                    <Table>
                        <TableHeader className="border-gray-100 dark:border-gray-800 border-y bg-gray-50/50 dark:bg-white/5">
                            <TableRow>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[200px]">
                                    Barber Details
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[150px]">
                                    Branch
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[150px]">
                                    Specialization
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[150px]">
                                    Contact
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-start text-xs dark:text-gray-400 uppercase tracking-wider min-w-[120px]">
                                    Status
                                </TableCell>
                                <TableCell isHeader className="py-4 px-6 font-semibold text-gray-500 text-end text-xs dark:text-gray-400 uppercase tracking-wider min-w-[100px]">
                                    Actions
                                </TableCell>
                            </TableRow>
                        </TableHeader>
                        <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {filteredBarbers.map((barber: any) => {
                                const branchId = barber.branch?.id || barber.branch?._id || barber.branchId || barber.branch_id;
                                const branchName = barber.branch?.name || 'Main Branch';

                                return (
                                    <TableRow key={barber.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                                        <TableCell className="py-4 px-6 text-start">
                                            <div className="flex items-center gap-3">
                                                <BarberAvatar
                                                    avatar={barber.avatar}
                                                    name={barber.name}
                                                    size="sm"
                                                    className="shrink-0"
                                                />
                                                <div className="flex flex-col text-start">
                                                    <Link
                                                        href={`/branch/${branchId}/barbers/${barber.id}`}
                                                        className="text-sm font-bold text-gray-800 dark:text-white hover:text-brand-500 transition-colors"
                                                    >
                                                        {barber.name}
                                                    </Link>
                                                    <span className="text-xs text-gray-400">{barber.email || 'No Email'}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4 px-6 text-start">
                                            <div className="inline-flex items-center px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20">
                                                <MapPin className="w-3 h-3 text-brand-500 mr-1.5" />
                                                <span className="text-xs font-bold text-brand-600 dark:text-brand-400">{branchName}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4 px-6 text-start">
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    {barber.specialization || (barber.experience ? `${barber.experience} Year(s) Exp` : 'Professional Barber')}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4 px-6 text-start">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center text-xs text-gray-500">
                                                    <Phone className="w-3 h-3 mr-1.5 text-gray-400" />
                                                    {barber.phone || 'No Phone'}
                                                </div>
                                                {(barber.status === 'active' || !barber.status) && (
                                                    <div className="flex items-center text-[10px] text-emerald-500 font-medium">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
                                                        Available
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4 px-6 text-start">
                                            <Badge color={(barber.status === 'active' || !barber.status) ? "success" : barber.status === 'inactive' ? "error" : "warning"}>
                                                {barber.status === 'active' ? "Active" : barber.status === 'inactive' ? "Inactive" : barber.status === 'on_leave' ? "On Leave" : "Active"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="py-4 px-6 text-end">
                                            <Link
                                                href={`/branch/${branchId}/barbers/${barber.id}`}
                                                className="inline-flex items-center justify-center px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-lg transition-all shadow-sm hover:shadow-brand-500/20"
                                            >
                                                View Profile
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                            {filteredBarbers.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-16 text-center">
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="w-12 h-12 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center text-gray-400">
                                                <Search size={24} />
                                            </div>
                                            <p className="text-gray-500 font-medium">No barbers found</p>
                                            <p className="text-gray-400 text-xs">
                                                {searchTerm ? `We couldn't find any barbers matching "${searchTerm}"` : "Try adjusting your filters."}
                                            </p>
                                            {searchTerm && (
                                                <button
                                                    onClick={() => setSearchTerm("")}
                                                    className="mt-2 text-brand-500 text-xs font-bold hover:underline"
                                                >
                                                    Clear Search
                                                </button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
