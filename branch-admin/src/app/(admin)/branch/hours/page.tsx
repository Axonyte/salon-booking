"use client";

import React, { useState, useEffect } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWorkingHours, useUpdateWorkingHours } from "@/hooks/api/useBranchQueries";

export default function BranchHours() {
    const pathname = usePathname();
    const { data: initialHours, isLoading } = useWorkingHours();
    const { mutate: updateHours, isPending } = useUpdateWorkingHours();

    const [hours, setHours] = useState<any[]>([]);

    useEffect(() => {
        if (initialHours) {
            setHours(initialHours);
        }
    }, [initialHours]);

    const handleToggleDay = (index: number) => {
        const newHours = [...hours];
        newHours[index].closed = !newHours[index].closed;
        setHours(newHours);
    };

    const handleTimeChange = (index: number, field: 'open' | 'close', value: string) => {
        const newHours = [...hours];
        newHours[index][field] = value;
        setHours(newHours);
    };

    const handleSubmit = () => {
        updateHours(hours);
    };

    if (isLoading) {
        return <div className="p-10 text-center animate-pulse">Loading working hours...</div>;
    }

    const tabs = [
        { name: "Information", path: "/branch/info" },
        { name: "Working Hours", path: "/branch/hours" },
        { name: "Emergency Closure", path: "/branch/closure" },
    ];

    return (
        <div className="space-y-6">
            <PageBreadcrumb pageTitle="Branch Working Hours" />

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

            <ComponentCard title="Weekly Availability">
                <div className="space-y-1">
                    {hours.map((item, index) => (
                        <div key={item.day} className="grid grid-cols-12 gap-4 items-center py-4 border-b border-gray-50 last:border-0 dark:border-gray-800/50">
                            <div className="col-span-12 sm:col-span-3">
                                <span className="font-bold text-gray-800 dark:text-gray-200">{item.day}</span>
                            </div>

                            <div className="col-span-6 sm:col-span-3">
                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        className="w-4 h-4 rounded text-brand-500 focus:ring-brand-500"
                                        checked={!item.closed}
                                        onChange={() => handleToggleDay(index)}
                                    />
                                    <span className="text-sm text-gray-500">{item.closed ? 'Closed' : 'Open'}</span>
                                </div>
                            </div>

                            <div className="col-span-6 sm:col-span-6 flex items-center gap-4">
                                <div className="flex-1">
                                    <input
                                        type="text"
                                        value={item.open}
                                        disabled={item.closed}
                                        onChange={(e) => handleTimeChange(index, 'open', e.target.value)}
                                        className="w-full h-10 px-3 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400 disabled:opacity-50"
                                    />
                                </div>
                                <span className="text-gray-400">to</span>
                                <div className="flex-1">
                                    <input
                                        type="text"
                                        value={item.close}
                                        disabled={item.closed}
                                        onChange={(e) => handleTimeChange(index, 'close', e.target.value)}
                                        className="w-full h-10 px-3 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400 disabled:opacity-50"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </ComponentCard>

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    onClick={() => setHours(initialHours || [])}
                    className="px-6 py-2.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 font-medium"
                >
                    Reset to Default
                </button>
                <button
                    onClick={handleSubmit}
                    disabled={isPending}
                    className={`px-8 py-2.5 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-all font-medium flex items-center gap-2 ${isPending ? "opacity-70 cursor-not-allowed" : ""}`}
                >
                    {isPending ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            Saving...
                        </>
                    ) : "Save Timeline"}
                </button>
            </div>
        </div>
    );
}
