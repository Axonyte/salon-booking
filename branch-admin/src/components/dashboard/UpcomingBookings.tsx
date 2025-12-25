"use client";
import React from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from "../ui/table";
import Badge from "../ui/badge/Badge";
import Image from "next/image";

interface Booking {
    id: number;
    customer: {
        name: string;
        image: string;
    };
    barber: string;
    service: string;
    time: string;
    status: "Upcoming" | "Ongoing" | "Completed";
}

const bookingsData: Booking[] = [
    {
        id: 1,
        customer: { name: "Ahmed Mansour", image: "/images/user/user-01.jpg" },
        barber: "Fadi",
        service: "Haircut & Beard",
        time: "10:30 AM",
        status: "Upcoming",
    },
    {
        id: 2,
        customer: { name: "John Doe", image: "/images/user/user-02.jpg" },
        barber: "Omar",
        service: "Regular Haircut",
        time: "11:15 AM",
        status: "Ongoing",
    },
    {
        id: 3,
        customer: { name: "Sami Al-Ali", image: "/images/user/user-03.jpg" },
        barber: "Fadi",
        service: "Full Grooming",
        time: "12:00 PM",
        status: "Upcoming",
    },
    {
        id: 4,
        customer: { name: "Robert Wilson", image: "/images/user/user-04.jpg" },
        barber: "Said",
        service: "Hair Color",
        time: "01:30 PM",
        status: "Upcoming",
    },
];

export const UpcomingBookings = () => {
    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
            <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                        Upcoming Bookings
                    </h3>
                </div>
                <button className="text-sm font-medium text-brand-500 hover:text-brand-600">
                    See all calendar
                </button>
            </div>
            <div className="max-w-full overflow-x-auto">
                <Table>
                    <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
                        <TableRow>
                            <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                                Customer
                            </TableCell>
                            <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                                Barber
                            </TableCell>
                            <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                                Service
                            </TableCell>
                            <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                                Time
                            </TableCell>
                            <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                                Status
                            </TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {bookingsData.map((booking) => (
                            <TableRow key={booking.id}>
                                <TableCell className="py-3">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 overflow-hidden rounded-full">
                                            {/* Note: In a real app we'd check if image exists, for now using placeholder logic */}
                                            <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-500 text-xs font-bold uppercase">
                                                {booking.customer.name.split(' ').map(n => n[0]).join('')}
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-800 text-theme-sm dark:text-white/90">
                                                {booking.customer.name}
                                            </p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                                    {booking.barber}
                                </TableCell>
                                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                                    {booking.service}
                                </TableCell>
                                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                                    {booking.time}
                                </TableCell>
                                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                                    <Badge
                                        size="sm"
                                        color={
                                            booking.status === "Completed"
                                                ? "success"
                                                : booking.status === "Ongoing"
                                                    ? "brand"
                                                    : "warning"
                                        }
                                    >
                                        {booking.status}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};
