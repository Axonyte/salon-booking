"use client";

import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import { UserCircleIcon, TimeIcon, ListIcon, PhotoIcon, LockIcon, PencilIcon } from "@/icons";
import { useBarber, useResetBarberPassword } from "@/hooks/api/useBarberQueries";
import { useServices } from "@/hooks/api/useServiceQueries";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Badge from "@/components/ui/badge/Badge";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";

export default function BarberProfile() {
    const params = useParams();
    const branchId = params?.id as string;
    const barberId = params?.barberId as string;
    const { data: barber, isLoading, isError } = useBarber(barberId);
    const { data: services } = useServices(branchId);
    const { mutate: resetPassword, isPending: isResetting } = useResetBarberPassword();
    const [newPassword, setNewPassword] = React.useState("");

    const generatePassword = () => {
        const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
        let password = "";
        for (let i = 0; i < 12; i++) {
            password += charset.charAt(Math.floor(Math.random() * charset.length));
        }
        setNewPassword(password);
    };

    const handleReset = () => {
        if (!newPassword) return;
        resetPassword({ id: barberId, password: newPassword }, {
            onSuccess: () => setNewPassword("")
        });
    };

    if (isLoading) {
        return <div className="p-10 text-center">Loading barber profile...</div>;
    }

    if (isError || !barber) {
        return <div className="p-10 text-center text-red-500">Error loading barber profile.</div>;
    }

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10 px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <PageBreadcrumb pageTitle={`${barber.name}'s Profile`} />
                <Link
                    href={`/branch/${branchId}/barbers/${barberId}/edit`}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-300 dark:hover:bg-white/5 transition-colors shadow-sm"
                >
                    <PencilIcon className="w-4 h-4" />
                    Edit Profile
                </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                {/* Left - Profile Header & Bio */}
                <div className="xl:col-span-1 space-y-6">
                    <ComponentCard title="Basic Info">
                        <div className="flex flex-col items-center py-6">
                            <div className="relative h-32 w-32 mb-4">
                                <div className="w-32 h-32 rounded-full bg-brand-50 flex items-center justify-center text-brand-500 overflow-hidden border-4 border-white shadow-sm dark:border-gray-800 dark:bg-gray-800 flex-shrink-0 p-0 leading-none">
                                    {barber.avatar ? (
                                        <img src={barber.avatar} alt={barber.name} className="w-full h-full object-cover block m-0" />
                                    ) : (
                                        <UserCircleIcon className="w-20 h-20 block m-0" />
                                    )}
                                </div>
                                <span className={`absolute bottom-2 right-2 h-5 w-5 rounded-full border-4 border-white dark:border-gray-800 ${barber.status === "active" ? "bg-green-500" : "bg-gray-400"}`}></span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white">{barber.name}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{barber.specialization}</p>
                            <div className="mt-3">
                                <Badge color={barber.status === "active" ? "success" : "light"}>{barber.status}</Badge>
                            </div>

                            <div className="w-full mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 space-y-4">
                                <div className="flex justify-between items-center px-4">
                                    <span className="text-xs text-gray-400 uppercase font-bold">Email</span>
                                    <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{barber.email}</span>
                                </div>
                                <div className="flex justify-between items-center px-4">
                                    <span className="text-xs text-gray-400 uppercase font-bold">Experience</span>
                                    <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{barber.experience || "Not set"}</span>
                                </div>
                            </div>
                        </div>
                    </ComponentCard>

                    <ComponentCard title="Account Security">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-xl text-orange-600 dark:bg-orange-500/10 mb-4">
                                <LockIcon className="w-5 h-5" />
                                <p className="text-xs font-medium">Reset barber's login password</p>
                            </div>

                            <div>
                                <Label>New Password</Label>
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <Input
                                            type="text"
                                            placeholder="Generate or enter"
                                            value={newPassword}
                                            onChange={(e: any) => setNewPassword(e.target.value)}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={generatePassword}
                                        className="px-3 py-2 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 transition-colors"
                                    >
                                        Gen
                                    </button>
                                </div>
                            </div>

                            <button
                                onClick={handleReset}
                                disabled={!newPassword || isResetting}
                                className={`w-full py-2.5 rounded-lg bg-orange-500 text-white text-sm font-bold hover:bg-orange-600 transition-all flex items-center justify-center gap-2 ${(!newPassword || isResetting) ? "opacity-50 cursor-not-allowed" : ""}`}
                            >
                                {isResetting ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Resetting...
                                    </>
                                ) : "Reset Password"}
                            </button>
                            <p className="text-[10px] text-gray-400 text-center italic">This will update the barber's mobile app credentials.</p>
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
                                    <p className="text-xs text-gray-500">{barber.workingHours?.start || "09:00 AM"} - {barber.workingHours?.end || "09:00 PM"}</p>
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
                        <div className="space-y-3">
                            {barber.services && barber.services.length > 0 ? (
                                barber.services.map((serviceId: string, index: number) => {
                                    const service = services?.find((s: any) => s.id === serviceId);
                                    if (!service) {
                                        return (
                                            <div key={index} className="p-3 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-gray-800">
                                                <span className="text-sm text-gray-400 italic">Service not found: {serviceId}</span>
                                            </div>
                                        );
                                    }
                                    return (
                                        <div key={index} className="p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-brand-200 dark:hover:border-brand-500/30 transition-colors">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h4 className="text-sm font-bold text-gray-800 dark:text-white">{service.name}</h4>
                                                        <Badge color={service.isGlobal ? "primary" : "warning"} size="sm">
                                                            {service.isGlobal ? "Global" : "Branch"}
                                                        </Badge>
                                                    </div>
                                                    {service.description && (
                                                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 mb-2">{service.description}</p>
                                                    )}
                                                    <div className="flex items-center gap-4 text-xs">
                                                        <span className="flex items-center gap-1 text-green-600 font-bold">
                                                            <span className="text-green-500">$</span>
                                                            {service.price}
                                                        </span>
                                                        <span className="flex items-center gap-1 text-gray-500">
                                                            <TimeIcon className="w-3.5 h-3.5" />
                                                            {service.duration} mins
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="py-8 text-center">
                                    <ListIcon className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                                    <p className="text-sm text-gray-400 italic">No services assigned yet.</p>
                                </div>
                            )}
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
