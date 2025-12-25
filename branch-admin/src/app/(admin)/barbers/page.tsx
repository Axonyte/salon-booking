"use client";
import React from "react";
import Badge from "@/components/ui/badge/Badge";
import Image from "next/image";
import Link from "next/link";
import { PlusIcon, TimeIcon, UserCircleIcon, CalenderIcon } from "@/icons";

interface Barber {
    id: number;
    name: string;
    image: string;
    status: "Active" | "Off-duty" | "Busy";
    todayBookings: number;
    specialties: string[];
}

const barbersData: Barber[] = [
    {
        id: 1,
        name: "Fadi Al-Amin",
        image: "/images/user/user-01.jpg",
        status: "Active",
        todayBookings: 8,
        specialties: ["Fade", "Beard Trim"],
    },
    {
        id: 2,
        name: "Omar Sharif",
        image: "/images/user/user-02.jpg",
        status: "Busy",
        todayBookings: 12,
        specialties: ["Classic Cut", "Styling"],
    },
    {
        id: 3,
        name: "Said Hassan",
        image: "/images/user/user-03.jpg",
        status: "Off-duty",
        todayBookings: 0,
        specialties: ["Coloring", "Long Hair"],
    },
    {
        id: 4,
        name: "Ali Raza",
        image: "/images/user/user-04.jpg",
        status: "Active",
        todayBookings: 5,
        specialties: ["Shaving", "Facial"],
    },
];

export default function BarberList() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Barbers</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Manage your branch barbers and their schedules</p>
                </div>
                <Link
                    href="/barbers/add"
                    className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 transition-colors"
                >
                    <PlusIcon />
                    Add New Barber
                </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-6">
                {barbersData.map((barber) => (
                    <div key={barber.id} className="group relative rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] transition-all hover:shadow-theme-md">
                        <div className="flex flex-col items-center text-center">
                            <div className="relative h-20 w-20 mb-4">
                                <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center text-gray-400 overflow-hidden border-2 border-white shadow-sm dark:border-gray-800">
                                    <UserCircleIcon className="w-12 h-12" />
                                </div>
                                <span className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white dark:border-gray-900 ${barber.status === "Active" ? "bg-green-500" : barber.status === "Busy" ? "bg-orange-500" : "bg-gray-400"
                                    }`}></span>
                            </div>

                            <h3 className="text-lg font-bold text-gray-800 dark:text-white capitalize">{barber.name}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{barber.specialties.join(" • ")}</p>

                            <div className="flex items-center gap-2 mb-4">
                                <Badge color={barber.status === "Active" ? "success" : barber.status === "Busy" ? "warning" : "light"}>
                                    {barber.status}
                                </Badge>
                            </div>

                            <div className="w-full grid grid-cols-2 gap-2 pt-4 border-t border-gray-100 dark:border-gray-800">
                                <div className="text-center">
                                    <span className="block text-xs text-gray-400 uppercase font-semibold">Today</span>
                                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{barber.todayBookings} Bookings</span>
                                </div>
                                <div className="text-center border-l border-gray-100 dark:border-gray-800">
                                    <span className="block text-xs text-gray-400 uppercase font-semibold">Rating</span>
                                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300">4.9/5</span>
                                </div>
                            </div>

                            <div className="mt-5 flex w-full gap-2">
                                <Link
                                    href={`/barbers/${barber.id}/schedule`}
                                    className="flex-1 flex justify-center items-center gap-2 rounded-lg border border-gray-200 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
                                >
                                    <TimeIcon className="w-4 h-4" />
                                    Schedule
                                </Link>
                                <Link
                                    href={`/barbers/edit/${barber.id}`}
                                    className="flex-1 flex justify-center items-center gap-2 rounded-lg border border-gray-200 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
                                >
                                    Edit
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
