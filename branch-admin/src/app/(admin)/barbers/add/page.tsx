"use client";
import React, { useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { UserCircleIcon, PlusIcon } from "@/icons";
import Link from "next/link";

export default function AddBarber() {
    const [specialties, setSpecialties] = useState<string[]>([]);
    const [newSpecialty, setNewSpecialty] = useState("");

    const addSpecialty = () => {
        if (newSpecialty && !specialties.includes(newSpecialty)) {
            setSpecialties([...specialties, newSpecialty]);
            setNewSpecialty("");
        }
    };

    const removeSpecialty = (s: string) => {
        setSpecialties(specialties.filter((item) => item !== s));
    };

    return (
        <div className="space-y-6">
            <PageBreadcrumb pageTitle="Add New Barber" />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                {/* Left Column - Profile Photo & Basic Info */}
                <div className="xl:col-span-1 space-y-6">
                    <ComponentCard title="Profile Photo">
                        <div className="flex flex-col items-center py-6">
                            <div className="relative h-32 w-32 mb-4 group cursor-pointer">
                                <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center text-gray-400 overflow-hidden border-4 border-white shadow-sm dark:border-gray-800 dark:bg-gray-800">
                                    <UserCircleIcon className="w-20 h-20" />
                                </div>
                                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="text-white text-xs font-medium uppercase">Change</span>
                                </div>
                            </div>
                            <p className="text-xs text-gray-400 text-center">Allowed JPG, GIF or PNG. Max size of 2MB</p>
                        </div>
                    </ComponentCard>

                    <ComponentCard title="Status & Rank">
                        <div className="space-y-4">
                            <div>
                                <Label>Work Status</Label>
                                <select className="w-full h-11 px-4 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400">
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                    <option value="busy">Busy</option>
                                </select>
                            </div>
                            <div>
                                <Label>Experience Level</Label>
                                <select className="w-full h-11 px-4 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400">
                                    <option value="junior">Junior Barber</option>
                                    <option value="senior">Senior Barber</option>
                                    <option value="master">Master Barber</option>
                                </select>
                            </div>
                        </div>
                    </ComponentCard>
                </div>

                {/* Right Column - Detailed Form */}
                <div className="xl:col-span-2 space-y-6">
                    <ComponentCard title="Personal Information">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Full Name</Label>
                                <Input type="text" placeholder="e.g. Fadi Al-Amin" />
                            </div>
                            <div>
                                <Label>Title / Role</Label>
                                <Input type="text" placeholder="e.g. Master Stylist" />
                            </div>
                            <div className="md:col-span-2">
                                <Label>Short Bio</Label>
                                <textarea
                                    rows={4}
                                    placeholder="Tell us about the barber's experience and style..."
                                    className="w-full p-4 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400"
                                ></textarea>
                            </div>
                        </div>
                    </ComponentCard>

                    <ComponentCard title="Specialties & Services">
                        <div className="space-y-4">
                            <div>
                                <Label>Add Specialty</Label>
                                <div className="flex gap-2">
                                    <Input
                                        type="text"
                                        placeholder="e.g. Fade, Beard Design"
                                        value={newSpecialty}
                                        onChange={(e: any) => setNewSpecialty(e.target.value)}
                                    />
                                    <button
                                        onClick={addSpecialty}
                                        type="button"
                                        className="h-11 px-4 bg-gray-100 rounded-lg text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                                    >
                                        Add
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {specialties.map(s => (
                                        <span key={s} className="inline-flex items-center gap-1 px-3 py-1 bg-brand-50 text-brand-500 rounded-full text-xs font-medium">
                                            {s}
                                            <button onClick={() => removeSpecialty(s)} className="hover:text-brand-700">&times;</button>
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <Label>Assigned Services</Label>
                                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-3 border border-gray-100 rounded-lg dark:border-gray-800">
                                    {["Classic Haircut", "Beard Trim", "Hot Shave", "Hair Coloring", "Scalp Treatment", "Styling"].map(service => (
                                        <label key={service} className="flex items-center gap-2 cursor-pointer">
                                            <input type="checkbox" className="rounded text-brand-500 focus:ring-brand-500" />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">{service}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </ComponentCard>

                    <div className="flex justify-end gap-3">
                        <Link
                            href="/barbers"
                            className="px-6 py-2.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300"
                        >
                            Cancel
                        </Link>
                        <button className="px-6 py-2.5 rounded-lg bg-brand-500 text-white hover:bg-brand-600">
                            Save Barber
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
