"use client";

import React from "react";
import Badge from "@/components/ui/badge/Badge";
import Link from "next/link";
import { PlusIcon, TimeIcon, UserCircleIcon } from "@/icons";
import { useBarbers } from "@/hooks/api/useBarberQueries";
import CardSkeleton from "@/components/ui/skeleton/CardSkeleton";

export default function BarberList() {
    const { data: barbers, isLoading, isError } = useBarbers();

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="h-10 w-48 bg-gray-200 rounded animate-pulse dark:bg-gray-700"></div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-6">
                    {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
                </div>
            </div>
        );
    }

    if (isError) {
        return <div className="p-10 text-center text-red-500">Error loading barbers. Please try again.</div>;
    }

    return (
        <div className="space-y-4 sm:space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">Barbers</h2>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Manage your branch barbers and their schedules</p>
                </div>
                <Link
                    href="/barbers/add"
                    className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-brand-600 transition-colors w-fit"
                >
                    <PlusIcon />
                    <span className="hidden sm:inline">Add New Barber</span>
                    <span className="sm:hidden">Add</span>
                </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-6">
                {barbers?.map((barber: any) => {
                    const barberId = barber.id || barber._id;
                    return (
                        <div key={barberId} className="group relative rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] transition-all hover:shadow-theme-md">
                            <div className="flex flex-col items-center text-center">
                                <div className="relative h-20 w-20 mb-4">
                                    <div className="w-20 h-20 rounded-full bg-brand-50 flex items-center justify-center text-brand-500 overflow-hidden border-2 border-white shadow-sm dark:border-gray-800 dark:bg-gray-800 flex-shrink-0 p-0 leading-none">
                                        {barber.avatar ? (
                                            <img src={barber.avatar} alt={barber.name} className="w-full h-full object-cover block m-0" />
                                        ) : (
                                            <UserCircleIcon className="w-12 h-12 block m-0" />
                                        )}
                                    </div>
                                    <span className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white dark:border-gray-900 ${barber.status === "active" ? "bg-green-500" : "bg-gray-400"
                                        }`}></span>
                                </div>

                                <h3 className="text-lg font-bold text-gray-800 dark:text-white capitalize">{barber.name}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{barber.specialization}</p>

                                <div className="flex items-center gap-2 mb-4">
                                    <Badge color={barber.status === "active" ? "success" : "light"}>
                                        {barber.status}
                                    </Badge>
                                </div>

                                <div className="w-full grid grid-cols-2 gap-2 pt-4 border-t border-gray-100 dark:border-gray-800">
                                    <div className="text-center">
                                        <span className="block text-xs text-gray-400 uppercase font-semibold">Today</span>
                                        <span className="text-sm font-bold text-gray-700 dark:text-gray-300">0 Bookings</span>
                                    </div>
                                    <div className="text-center border-l border-gray-100 dark:border-gray-800">
                                        <span className="block text-xs text-gray-400 uppercase font-semibold">Joined</span>
                                        <span className="text-sm font-bold text-gray-700 dark:text-gray-300">
                                            {barber.createdAt ? new Date(barber.createdAt).toLocaleDateString() : 'N/A'}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-5 flex w-full gap-2">
                                    <Link
                                        href={`/barbers/${barberId}/schedule`}
                                        className="flex-1 flex justify-center items-center gap-2 rounded-lg border border-gray-200 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
                                    >
                                        <TimeIcon className="w-4 h-4" />
                                        Schedule
                                    </Link>
                                    <Link
                                        href={`/barbers/${barberId}`}
                                        className="flex-1 flex justify-center items-center gap-2 rounded-lg border border-gray-200 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
                                    >
                                        View Profile
                                    </Link>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
