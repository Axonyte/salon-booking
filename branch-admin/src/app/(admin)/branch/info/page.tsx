"use client";

import React, { useState, useEffect } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBranchInfo, useUpdateBranchInfo } from "@/hooks/api/useBranchQueries";

export default function BranchInfo() {
    const pathname = usePathname();
    const { data: branch, isLoading } = useBranchInfo();
    const { mutate: updateBranch, isPending } = useUpdateBranchInfo();

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        address: "",
        mapsUrl: "",
        isOpen: true
    });

    useEffect(() => {
        if (branch) {
            setFormData({
                name: branch.name,
                phone: branch.phone,
                address: branch.address,
                mapsUrl: branch.mapsUrl,
                isOpen: branch.isOpen
            });
        }
    }, [branch]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateBranch(formData);
    };

    if (isLoading) {
        return <div className="p-10 text-center animate-pulse">Loading branch information...</div>;
    }

    const tabs = [
        { name: "Information", path: "/branch/info" },
        { name: "Working Hours", path: "/branch/hours" },
        { name: "Emergency Closure", path: "/branch/closure" },
    ];

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <PageBreadcrumb pageTitle="Branch Profile" />

            {/* Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-800">
                {tabs.map((tab) => (
                    <Link
                        key={tab.path}
                        href={tab.path}
                        className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${pathname === tab.path
                            ? "border-brand-500 text-brand-500"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        {tab.name}
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                {/* Main Info */}
                <div className="xl:col-span-2 space-y-6">
                    <ComponentCard title="General Details">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Branch Name</Label>
                                <Input type="text" value={formData.name} disabled />
                                <p className="mt-1 text-xs text-gray-400">Name is locked by system admin.</p>
                            </div>
                            <div>
                                <Label>Contact Number</Label>
                                <Input
                                    type="text"
                                    value={formData.phone}
                                    onChange={(e: any) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <Label>Address</Label>
                                <Input
                                    type="text"
                                    value={formData.address}
                                    onChange={(e: any) => setFormData({ ...formData, address: e.target.value })}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <Label>Google Maps Link</Label>
                                <Input
                                    type="text"
                                    value={formData.mapsUrl}
                                    onChange={(e: any) => setFormData({ ...formData, mapsUrl: e.target.value })}
                                />
                            </div>
                        </div>
                    </ComponentCard>
                </div>

                {/* Status Card */}
                <div className="xl:col-span-1 space-y-6">
                    <ComponentCard title="Operational Status">
                        <div className={`flex items-center justify-between p-4 rounded-xl mb-4 ${formData.isOpen ? 'bg-green-50 dark:bg-green-500/10' : 'bg-red-50 dark:bg-red-500/10'}`}>
                            <div>
                                <p className={`text-sm font-bold ${formData.isOpen ? 'text-green-700 dark:text-green-500' : 'text-red-700 dark:text-red-500'}`}>
                                    {formData.isOpen ? 'Currently Open' : 'Currently Closed'}
                                </p>
                                <p className={`text-xs ${formData.isOpen ? 'text-green-600/80 dark:text-green-500/80' : 'text-red-600/80 dark:text-red-500/80'}`}>
                                    {formData.isOpen ? 'Customers can book slots' : 'Booking is disabled'}
                                </p>
                            </div>
                            <div className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={formData.isOpen}
                                    onChange={(e) => setFormData({ ...formData, isOpen: e.target.checked })}
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <p className="text-sm text-gray-500">To temporarily close the branch, toggle the switch above. This will hide the branch from customer discovery immediately.</p>
                            <button type="button" className="w-full py-2.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-sm font-medium transition-colors">
                                Force Close All Slots Today
                            </button>
                        </div>
                    </ComponentCard>
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={isPending}
                    className={`px-8 py-2.5 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-all font-medium flex items-center gap-2 ${isPending ? "opacity-70 cursor-not-allowed" : ""}`}
                >
                    {isPending ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            Updating...
                        </>
                    ) : "Update Information"}
                </button>
            </div>
        </form>
    );
}
