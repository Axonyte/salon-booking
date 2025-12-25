"use client";
import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { UserIcon, TimeIcon, PencilIcon, TrashBinIcon, PlusIcon } from "@/icons";

const activities = [
    { id: 1, user: "Musharof C.", action: "Updated working hours", target: "Branch Schedule", time: "10 mins ago", icon: <TimeIcon className="w-5 h-5 text-blue-500" /> },
    { id: 2, user: "Musharof C.", action: "Added new service", target: "Luxury Shave", time: "2 hours ago", icon: <PlusIcon className="w-5 h-5 text-green-500" /> },
    { id: 3, user: "System", action: "Automatic Closure", target: "Emergency Closure", time: "Yesterday", icon: <TimeIcon className="w-5 h-5 text-red-500" /> },
    { id: 4, user: "Musharof C.", action: "Modified barber details", target: "Fadi Al-Amin", time: "2 days ago", icon: <PencilIcon className="w-5 h-5 text-orange-500" /> },
];

export default function History() {
    return (
        <div className="space-y-6">
            <PageBreadcrumb pageTitle="Activity Log" />

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                    <h3 className="text-sm font-bold text-gray-800 dark:text-white">Recent Activity</h3>
                </div>

                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                    {activities.map((activity) => (
                        <div key={activity.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center dark:bg-white/5">
                                {activity.icon}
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
                    ))}
                </div>
            </div>

            <div className="text-center py-6">
                <p className="text-sm text-gray-400 italic">Showing last 48 hours of activity.</p>
            </div>
        </div>
    );
}
