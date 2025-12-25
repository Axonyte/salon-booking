"use client";
import React from "react";
import Calendar from "@/components/calendar/Calendar";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BookingsCalendar() {
    const pathname = usePathname();
    const tabs = [
        { name: "List View", path: "/bookings" },
        { name: "Calendar View", path: "/bookings/calendar" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Bookings Calendar</h2>
                <div className="flex border border-gray-200 rounded-lg p-1 bg-white dark:bg-white/5 dark:border-gray-800">
                    {tabs.map(tab => (
                        <Link
                            key={tab.path}
                            href={tab.path}
                            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${pathname === tab.path ? "bg-brand-500 text-white" : "text-gray-500 hover:text-gray-700"
                                }`}
                        >
                            {tab.name}
                        </Link>
                    ))}
                </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
                <Calendar />
            </div>
        </div>
    );
}
