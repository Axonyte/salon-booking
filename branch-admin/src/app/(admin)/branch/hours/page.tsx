"use client";
import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BranchHours() {
    const pathname = usePathname();

    const tabs = [
        { name: "Information", path: "/branch/info" },
        { name: "Working Hours", path: "/branch/hours" },
        { name: "Emergency Closure", path: "/branch/closure" },
    ];

    const days = [
        "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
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
                    {days.map((day) => (
                        <div key={day} className="grid grid-cols-12 gap-4 items-center py-4 border-b border-gray-50 last:border-0 dark:border-gray-800/50">
                            <div className="col-span-12 sm:col-span-3">
                                <span className="font-bold text-gray-800 dark:text-gray-200">{day}</span>
                            </div>

                            <div className="col-span-6 sm:col-span-3">
                                <div className="flex items-center gap-3">
                                    <input type="checkbox" className="w-4 h-4 rounded text-brand-500 focus:ring-brand-500" defaultChecked={day !== "Sunday"} />
                                    <span className="text-sm text-gray-500">Open</span>
                                </div>
                            </div>

                            <div className="col-span-6 sm:col-span-6 flex items-center gap-4">
                                <div className="flex-1">
                                    <input
                                        type="time"
                                        defaultValue="09:00"
                                        className="w-full h-10 px-3 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400"
                                    />
                                </div>
                                <span className="text-gray-400">to</span>
                                <div className="flex-1">
                                    <input
                                        type="time"
                                        defaultValue="21:00"
                                        className="w-full h-10 px-3 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </ComponentCard>

            <div className="flex justify-end gap-3">
                <button className="px-6 py-2.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 font-medium font-medium">
                    Reset to Default
                </button>
                <button className="px-8 py-2.5 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors font-medium">
                    Save Timeline
                </button>
            </div>
        </div>
    );
}
