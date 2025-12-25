"use client";
import React, { useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { SearchIcon, FilterIcon, MoreIcon } from "@/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface Booking {
    id: string;
    customer: string;
    service: string;
    barber: string;
    date: string;
    time: string;
    price: string;
    status: "Completed" | "Soon" | "Ongoing" | "Cancelled";
}

const bookingsData: Booking[] = [
    { id: "#BK-8492", customer: "Ahmed Mansour", service: "Haircut", barber: "Fadi", date: "2025-05-20", time: "10:30 AM", price: "$30.00", status: "Soon" },
    { id: "#BK-8491", customer: "John Doe", service: "Wash & Style", barber: "Omar", date: "2025-05-20", time: "11:15 AM", price: "$25.00", status: "Ongoing" },
    { id: "#BK-8490", customer: "Sami Al-Ali", service: "Full Grooming", barber: "Fadi", date: "2025-05-19", time: "05:00 PM", price: "$55.00", status: "Completed" },
    { id: "#BK-8489", customer: "Robert Wilson", service: "Hair Dye", barber: "Said", date: "2025-05-19", time: "02:00 PM", price: "$40.00", status: "Cancelled" },
];

export default function BookingsList() {
    const pathname = usePathname();
    const tabs = [
        { name: "List View", path: "/bookings" },
        { name: "Calendar View", path: "/bookings/calendar" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Bookings</h2>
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

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        <SearchIcon className="w-5 h-5" />
                    </span>
                    <input
                        type="text"
                        placeholder="Search by ID, name or phone..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 outline-none dark:bg-white/5 dark:border-gray-800"
                    />
                </div>
                <div className="flex gap-2">
                    <select className="px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800">
                        <option>All Status</option>
                        <option>Soon</option>
                        <option>Ongoing</option>
                        <option>Completed</option>
                        <option>Cancelled</option>
                    </select>
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 dark:bg-white/5 dark:border-gray-800 dark:text-gray-300">
                        <FilterIcon />
                        Advanced
                    </button>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                <Table>
                    <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
                        <TableRow>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Booking ID
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Customer
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Service & Barber
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Date & Time
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Amount
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Status
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-end text-sm dark:text-gray-400">
                                Action
                            </TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {bookingsData.map((booking) => (
                            <TableRow key={booking.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                                <TableCell className="py-4 px-4">
                                    <span className="text-sm font-bold text-gray-800 dark:text-white">{booking.id}</span>
                                </TableCell>
                                <TableCell className="py-4 px-4">
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{booking.customer}</span>
                                </TableCell>
                                <TableCell className="py-4 px-4">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-gray-800 dark:text-white">{booking.service}</span>
                                        <span className="text-xs text-brand-500">with {booking.barber}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="py-4 px-4">
                                    <div className="flex flex-col text-sm">
                                        <span className="text-gray-800 dark:text-white">{booking.date}</span>
                                        <span className="text-gray-500">{booking.time}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="py-4 px-4">
                                    <span className="text-sm font-bold text-gray-800 dark:text-white">{booking.price}</span>
                                </TableCell>
                                <TableCell className="py-4 px-4">
                                    <Badge color={
                                        booking.status === "Completed" ? "success" :
                                            booking.status === "Ongoing" ? "primary" :
                                                booking.status === "Cancelled" ? "error" : "warning"
                                    }>
                                        {booking.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="py-4 px-4 text-end">
                                    <button className="p-2 text-gray-400 hover:text-gray-600">
                                        <MoreIcon />
                                    </button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
