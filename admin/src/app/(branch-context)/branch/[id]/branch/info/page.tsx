"use client";

import React, { useState, useEffect } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { useBranchAdminInfo, useUpdateBranchInfo } from "@/hooks/api/useBranchQueries";

export default function BranchInfo() {
    const pathname = usePathname();
    const params = useParams();
    const branchId = params?.id as string;

    const { data: branch, isLoading } = useBranchAdminInfo(branchId);
    const { mutate: updateBranch, isPending } = useUpdateBranchInfo();

    const [formData, setFormData] = useState({
        phone: "",
        address: "",
        mapsUrl: "",
    });

    useEffect(() => {
        if (branch) {
            setFormData({
                phone: branch.phone || "",
                address: branch.address || "",
                mapsUrl: branch.mapsUrl || "",
            });
        }
    }, [branch]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!branchId) return;
        updateBranch({ id: branchId, data: formData });
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center p-20 space-y-4">
                <div className="w-10 h-10 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
                <p className="text-gray-500 font-medium animate-pulse">Loading branch information...</p>
            </div>
        );
    }

    const tabs = [
        { name: "Information", path: `/branch/${branchId}/branch/info` },
        { name: "Working Hours", path: `/branch/${branchId}/branch/hours` },
    ];

    return (
        <form onSubmit={handleSubmit} className="space-y-6 max-w-[1600px] mx-auto pb-10 px-4 sm:px-6">
            <PageBreadcrumb pageTitle="Branch Profile" />

            {/* Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-800">
                {tabs.map((tab) => (
                    <Link
                        key={tab.path}
                        href={tab.path}
                        className={`px-8 py-4 text-sm font-bold transition-all relative ${pathname === tab.path
                            ? "text-brand-500"
                            : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                            }`}
                    >
                        {tab.name}
                        {pathname === tab.path && (
                            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-500 rounded-t-full shadow-[0_-2px_10px_rgba(var(--brand-500),0.4)]"></span>
                        )}
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1">
                {/* Information Card */}
                <div className="space-y-6">
                    <ComponentCard title="Branch Information" desc="Public details that customers see in the booking app.">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5 ml-1">Branch Name</label>
                                <input
                                    type="text"
                                    value={branch?.name || ""}
                                    disabled
                                    className="w-full h-12 px-4 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-xl text-sm text-gray-400 cursor-not-allowed transition-all"
                                />
                                <p className="mt-1.5 ml-1 text-[10px] text-gray-400 italic">Branch name can only be changed by a Super Admin.</p>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5 ml-1">Contact Number</label>
                                <input
                                    type="text"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5 ml-1">Full Address</label>
                                <input
                                    type="text"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5 ml-1">Google Maps URL</label>
                                <input
                                    type="text"
                                    value={formData.mapsUrl}
                                    onChange={(e) => setFormData({ ...formData, mapsUrl: e.target.value })}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                                />
                            </div>
                        </div>
                    </ComponentCard>
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-6">
                <button
                    type="submit"
                    disabled={isPending}
                    className={`px-10 py-4 bg-brand-500 text-white rounded-2xl hover:bg-brand-600 shadow-xl shadow-brand-500/25 transition-all font-bold flex items-center gap-3 active:scale-95 ${isPending ? "opacity-70 cursor-not-allowed" : ""}`}
                >
                    {isPending ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                            Saving...
                        </>
                    ) : "Save Changes"}
                </button>
            </div>
        </form>
    );
}
