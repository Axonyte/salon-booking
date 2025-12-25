"use client";

import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { UserIcon, TimeIcon, PencilIcon, TrashBinIcon, PlusIcon } from "@/icons";
import { useActivityHistory } from "@/hooks/api/useHistoryQueries";

const ICON_MAP: Record<string, any> = {
    create: { icon: PlusIcon, color: "text-green-500" },
    update: { icon: PencilIcon, color: "text-blue-500" },
    delete: { icon: TrashBinIcon, color: "text-red-500" },
    default: { icon: TimeIcon, color: "text-gray-400" }
};

export default function History() {
    const { data: activities, isLoading, isError } = useActivityHistory();

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="h-8 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:bg-white/5 dark:border-gray-800">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-20 border-b border-gray-100 last:border-0 animate-pulse"></div>
                    ))}
                </div>
            </div>
        );
    }

    if (isError) {
        return <div className="p-10 text-center text-red-500">Error loading history. Please try again.</div>;
    }

    return (
        <div className="space-y-6">
            <PageBreadcrumb pageTitle="Activity Log" />

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                    <h3 className="text-sm font-bold text-gray-800 dark:text-white">Recent Activity</h3>
                </div>

                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                    {activities?.map((activity: any) => {
                        const config = ICON_MAP[activity.type] || ICON_MAP.default;
                        const Icon = config.icon;
                        return (
                            <div key={activity.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
                                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center dark:bg-white/5">
                                    <Icon className={`w-5 h-5 ${config.color}`} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-gray-800 dark:text-white">
                                        {activity.user} <span className="font-normal text-gray-500">{activity.action}</span>
                                    </p>
                                    <p className="text-xs text-brand-500 mt-0.5">{activity.target}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-400">{activity.time}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="text-center py-6">
                <p className="text-sm text-gray-400 italic">Showing last 48 hours of activity.</p>
            </div>
        </div>
    );
}
