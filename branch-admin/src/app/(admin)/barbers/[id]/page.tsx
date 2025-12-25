"use client";

import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import { UserCircleIcon, TimeIcon, ListIcon, PhotoIcon } from "@/icons";
import { useBarber } from "@/hooks/api/useBarberQueries";
import { useParams } from "next/navigation";
import Image from "next/image";
import Badge from "@/components/ui/badge/Badge";

export default function BarberProfile() {
    const { id } = useParams();
    const { data: barber, isLoading, isError } = useBarber(id as string);

    if (isLoading) {
        return <div className="p-10 text-center">Loading barber profile...</div>;
    }

    if (isError || !barber) {
        return <div className="p-10 text-center text-red-500">Error loading barber profile.</div>;
    }

    return (
        <div className="space-y-6">
            <PageBreadcrumb pageTitle={`${barber.name}'s Profile`} />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                {/* Left - Profile Header & Bio */}
                <div className="xl:col-span-1 space-y-6">
                    <ComponentCard title="Basic Info">
                        <div className="flex flex-col items-center py-6">
                            <div className="relative h-32 w-32 mb-4">
                                <div className="w-full h-full rounded-full bg-brand-50 flex items-center justify-center text-brand-500 overflow-hidden border-4 border-white shadow-sm dark:border-gray-800 dark:bg-gray-800">
                                    <UserCircleIcon className="w-20 h-20" />
                                </div>
                                <span className={`absolute bottom-2 right-2 h-5 w-5 rounded-full border-4 border-white dark:border-gray-800 ${barber.status === "Active" ? "bg-green-500" : "bg-orange-500"}`}></span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white">{barber.name}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{barber.role}</p>
                            <div className="mt-3">
                                <Badge color={barber.status === "Active" ? "success" : "warning"}>{barber.status}</Badge>
                            </div>

                            <div className="w-full mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 space-y-4">
                                <div className="flex justify-between items-center px-4">
                                    <span className="text-xs text-gray-400 uppercase font-bold">Email</span>
                                    <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{barber.email}</span>
                                </div>
                                <div className="flex justify-between items-center px-4">
                                    <span className="text-xs text-gray-400 uppercase font-bold">Experience</span>
                                    <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{barber.experience}</span>
                                </div>
                            </div>
                        </div>
                    </ComponentCard>

                    <ComponentCard title="About & Bio">
                        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                            {barber.bio}
                        </p>
                    </ComponentCard>
                </div>

                {/* Right - Details, Services, Gallery */}
                <div className="xl:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <ComponentCard title="Working Hours">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-brand-50 rounded-xl text-brand-500 dark:bg-brand-500/10">
                                    <TimeIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-800 dark:text-white">Daily Schedule</p>
                                    <p className="text-xs text-gray-500">{barber.workingHours.start} - {barber.workingHours.end}</p>
                                </div>
                            </div>
                        </ComponentCard>

                        <ComponentCard title="Expertise">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-green-50 rounded-xl text-green-500 dark:bg-green-500/10">
                                    <ListIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-800 dark:text-white">{barber.services?.length} Specializations</p>
                                    <p className="text-xs text-gray-500">Qualified service provider</p>
                                </div>
                            </div>
                        </ComponentCard>
                    </div>

                    <ComponentCard title="Services Offered">
                        <div className="flex flex-wrap gap-2">
                            {barber.services?.map((service: string, index: number) => (
                                <span key={index} className="px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg text-xs font-medium dark:bg-white/5 dark:text-gray-400 border border-gray-100 dark:border-gray-800">
                                    {service}
                                </span>
                            ))}
                        </div>
                    </ComponentCard>

                    <ComponentCard title="Work Gallery">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {barber.gallery?.map((img: string, index: number) => (
                                <div key={index} className="aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 relative group">
                                    <Image
                                        src={img}
                                        alt={`Work by ${barber.name}`}
                                        fill
                                        className="object-cover transition-transform group-hover:scale-110"
                                    />
                                </div>
                            ))}
                            {(!barber.gallery || barber.gallery.length === 0) && (
                                <div className="col-span-full py-10 text-center bg-gray-50 rounded-xl dark:bg-white/5">
                                    <PhotoIcon className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                                    <p className="text-xs text-gray-400 italic">No gallery images uploaded yet.</p>
                                </div>
                            )}
                        </div>
                    </ComponentCard>
                </div>
            </div>
        </div>
    );
}
