"use client";

import React, { useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { UserCircleIcon } from "@/icons";
import Link from "next/link";
import { useAddBarber } from "@/hooks/api/useBarberQueries";
import { useRouter } from "next/navigation";

export default function AddBarber() {
    const router = useRouter();
    const { mutate: addBarber, isPending } = useAddBarber();

    const [formData, setFormData] = useState({
        name: "",
        role: "",
        bio: "",
        status: "active",
        level: "senior"
    });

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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addBarber({ ...formData, specialties }, {
            onSuccess: () => {
                router.push("/barbers");
            }
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <PageBreadcrumb pageTitle="Add New Barber" />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                {/* Left Column - Profile Photo & Basic Info */}
                <div className="xl:col-span-1 space-y-6">
                    <ComponentCard title="Profile Photo">
                        <div className="flex flex-col items-center py-6">
                            <div className="relative h-32 w-32 mb-4 group cursor-pointer">
                                <div className="w-full h-full rounded-full bg-brand-50 flex items-center justify-center text-brand-500 overflow-hidden border-4 border-white shadow-sm dark:border-gray-800 dark:bg-gray-800">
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
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    className="w-full h-11 px-4 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400"
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                    <option value="busy">Busy</option>
                                </select>
                            </div>
                            <div>
                                <Label>Experience Level</Label>
                                <select
                                    value={formData.level}
                                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                                    className="w-full h-11 px-4 border border-gray-200 rounded-lg bg-transparent text-sm focus:border-brand-500 focus:outline-none dark:border-gray-800 dark:text-gray-400"
                                >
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
                                <Input
                                    type="text"
                                    placeholder="e.g. Fadi Al-Amin"
                                    value={formData.name}
                                    onChange={(e: any) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <Label>Title / Role</Label>
                                <Input
                                    type="text"
                                    placeholder="e.g. Master Stylist"
                                    value={formData.role}
                                    onChange={(e: any) => setFormData({ ...formData, role: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="md:col-span-2">
                                <Label>Short Bio</Label>
                                <textarea
                                    rows={4}
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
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
                                        className="h-11 px-4 bg-gray-100 rounded-lg text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 transition-colors"
                                    >
                                        Add
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {specialties.map(s => (
                                        <span key={s} className="inline-flex items-center gap-1 px-3 py-1 bg-brand-50 text-brand-500 rounded-full text-xs font-medium">
                                            {s}
                                            <button type="button" onClick={() => removeSpecialty(s)} className="hover:text-brand-700 font-bold">&times;</button>
                                        </span>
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
                        <button
                            type="submit"
                            disabled={isPending}
                            className={`px-6 py-2.5 rounded-lg bg-brand-500 text-white hover:bg-brand-600 transition-all flex items-center gap-2 ${isPending ? "opacity-70 cursor-not-allowed" : ""}`}
                        >
                            {isPending ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Saving...
                                </>
                            ) : "Save Barber"}
                        </button>
                    </div>
                </div>
            </div>
        </form>
    );
}
