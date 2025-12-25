"use client";
import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { BellIcon, CalenderIcon, InfoIcon, AlertIcon } from "@/icons";

const notifications = [
    { id: 1, type: "booking", title: "New Booking Received", message: "Ahmed Mansour booked a Classic Haircut for tomorrow at 10:30 AM.", time: "2 mins ago", icon: <CalenderIcon className="w-5 h-5 text-brand-500" />, bg: "bg-brand-50" },
    { id: 2, type: "system", title: "System Update", message: "New version of Branch Admin is now live with Arabic RTL support.", time: "1 hour ago", icon: <InfoIcon className="w-5 h-5 text-blue-500" />, bg: "bg-blue-50" },
    { id: 3, type: "warning", title: "Low Slots Warning", message: "Fadi Al-Amin has only 2 slots remaining for today.", time: "3 hours ago", icon: <AlertIcon className="w-5 h-5 text-orange-500" />, bg: "bg-orange-50" },
    { id: 4, type: "booking", title: "Booking Cancelled", message: "Robert Wilson cancelled his appointment for 2:00 PM.", time: "5 hours ago", icon: <AlertIcon className="w-5 h-5 text-red-500" />, bg: "bg-red-50" },
];

export default function Notifications() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <PageBreadcrumb pageTitle="Notifications" />
                <button className="text-sm font-medium text-brand-500 hover:underline">Mark all as read</button>
            </div>

            <div className="space-y-4">
                {notifications.map((notif) => (
                    <div key={notif.id} className="flex gap-4 p-4 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 transition-colors dark:bg-white/[0.03] dark:border-gray-800">
                        <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${notif.bg}`}>
                            {notif.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1">
                                <h3 className="text-sm font-bold text-gray-800 dark:text-white">{notif.title}</h3>
                                <span className="text-xs text-gray-400 whitespace-nowrap">{notif.time}</span>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                                {notif.message}
                            </p>
                            <div className="mt-3 flex gap-4">
                                <button className="text-xs font-bold text-brand-500 hover:text-brand-600">View Details</button>
                                <button className="text-xs font-medium text-gray-400 hover:text-gray-600">Dismiss</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="text-center py-10">
                <button className="px-6 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 dark:bg-white/5 dark:border-gray-800 dark:text-gray-400">
                    Load More Notifications
                </button>
            </div>
        </div>
    );
}
