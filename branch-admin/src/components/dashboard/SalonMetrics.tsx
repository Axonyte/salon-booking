"use client";
import React from "react";
import Badge from "../ui/badge/Badge";
import { ArrowDownIcon, ArrowUpIcon, CalenderIcon, GroupIcon, DollarLineIcon } from "@/icons";

export const SalonMetrics = () => {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
            {/* Today's Bookings */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                <div className="flex items-center justify-center w-12 h-12 bg-blue-50 rounded-xl dark:bg-blue-500/10">
                    <CalenderIcon className="text-blue-600 size-6" />
                </div>
                <div className="flex items-end justify-between mt-5">
                    <div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">Today's Bookings</span>
                        <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">24</h4>
                    </div>
                    <Badge color="success">
                        <ArrowUpIcon />
                        12%
                    </Badge>
                </div>
            </div>

            {/* Revenue Today */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                <div className="flex items-center justify-center w-12 h-12 bg-green-50 rounded-xl dark:bg-green-500/10">
                    <DollarLineIcon className="text-green-600 size-6" />
                </div>
                <div className="flex items-end justify-between mt-5">
                    <div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">Revenue Today</span>
                        <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">$1,250</h4>
                    </div>
                    <Badge color="success">
                        <ArrowUpIcon />
                        8%
                    </Badge>
                </div>
            </div>

            {/* Active Barbers */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                <div className="flex items-center justify-center w-12 h-12 bg-orange-50 rounded-xl dark:bg-orange-500/10">
                    <GroupIcon className="text-orange-600 size-6" />
                </div>
                <div className="flex items-end justify-between mt-5">
                    <div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">Active Barbers</span>
                        <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">8 / 12</h4>
                    </div>
                </div>
            </div>

            {/* Weekly Revenue */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                <div className="flex items-center justify-center w-12 h-12 bg-purple-50 rounded-xl dark:bg-purple-500/10">
                    <DollarLineIcon className="text-purple-600 size-6" />
                </div>
                <div className="flex items-end justify-between mt-5">
                    <div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">This Week Revenue</span>
                        <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">$8,420</h4>
                    </div>
                    <Badge color="error">
                        <ArrowDownIcon />
                        3%
                    </Badge>
                </div>
            </div>

            {/* Status Cards Row */}
            <div className="col-span-1 sm:col-span-2 lg:col-span-4 grid grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
                <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 dark:bg-white/5 dark:border-gray-800">
                    <span className="text-xs text-gray-500 uppercase font-semibold">Upcoming</span>
                    <p className="text-xl font-bold text-gray-800 dark:text-white mt-1">12</p>
                </div>
                <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 dark:bg-white/5 dark:border-gray-800">
                    <span className="text-xs text-gray-500 uppercase font-semibold text-blue-600">Ongoing</span>
                    <p className="text-xl font-bold text-gray-800 dark:text-white mt-1">4</p>
                </div>
                <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 dark:bg-white/5 dark:border-gray-800">
                    <span className="text-xs text-gray-500 uppercase font-semibold text-green-600">Completed</span>
                    <p className="text-xl font-bold text-gray-800 dark:text-white mt-1">36</p>
                </div>
                <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 dark:bg-white/5 dark:border-gray-800">
                    <span className="text-xs text-gray-500 uppercase font-semibold text-red-600">Cancelled</span>
                    <p className="text-xl font-bold text-gray-800 dark:text-white mt-1">2</p>
                </div>
            </div>
        </div>
    );
};
