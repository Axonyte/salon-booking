"use client";
import React from "react";
import Badge from "@/components/ui/badge/Badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { PlusIcon, PencilIcon, TrashBinIcon } from "@/icons";
import Link from "next/link";

interface Service {
    id: number;
    name: string;
    duration: string;
    price: string;
    status: "Active" | "Disabled";
}

const servicesData: Service[] = [
    { id: 1, name: "Classic Haircut", duration: "30 min", price: "$30.00", status: "Active" },
    { id: 2, name: "Beard Trim", duration: "20 min", price: "$15.00", status: "Active" },
    { id: 3, name: "Luxury Shave", duration: "45 min", price: "$45.00", status: "Active" },
    { id: 4, name: "Hair Coloring", duration: "60 min", price: "$60.00", status: "Disabled" },
    { id: 5, name: "Head Massage", duration: "15 min", price: "$20.00", status: "Active" },
];

export default function ServiceList() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Services</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Manage your branch services, pricing and durations</p>
                </div>
                <div className="flex gap-3">
                    <Link
                        href="/services/packages"
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        Packages & Deals
                    </Link>
                    <Link
                        href="/services/add"
                        className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 transition-colors"
                    >
                        <PlusIcon />
                        Add New Service
                    </Link>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-2 dark:border-gray-800 dark:bg-white/[0.03]">
                <Table>
                    <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
                        <TableRow>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Service Name
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Duration
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Price
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-start text-sm dark:text-gray-400">
                                Status
                            </TableCell>
                            <TableCell isHeader className="py-4 px-4 font-medium text-gray-500 text-end text-sm dark:text-gray-400">
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {servicesData.map((service) => (
                            <TableRow key={service.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                                <TableCell className="py-4 px-4">
                                    <span className="font-bold text-gray-800 dark:text-white">{service.name}</span>
                                </TableCell>
                                <TableCell className="py-4 px-4 text-gray-500 text-sm dark:text-gray-400">
                                    {service.duration}
                                </TableCell>
                                <TableCell className="py-4 px-4 text-gray-800 font-medium text-sm dark:text-white">
                                    {service.price}
                                </TableCell>
                                <TableCell className="py-4 px-4">
                                    <Badge color={service.status === "Active" ? "success" : "light"}>
                                        {service.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="py-4 px-4 text-end">
                                    <div className="flex justify-end gap-2">
                                        <button className="p-2 text-gray-400 hover:text-brand-500 transition-colors">
                                            <PencilIcon className="w-5 h-5" />
                                        </button>
                                        <button className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                                            <TrashBinIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
