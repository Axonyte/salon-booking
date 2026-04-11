"use client";

import React from "react";
import Image from "next/image";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import { useBarber, useUpdateBarber } from "@/hooks/api/useBarberQueries";
import { useParams, useRouter } from "next/navigation";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import BarberAvatar from "@/components/barbers/BarberAvatar";
import { PhotoIcon } from "@/icons";
import { barberService } from "@/services/barber.service";

export default function EditBarber() {
    const params = useParams();
    const branchId = params?.id as string;
    const barberId = params?.barberId as string;
    const router = useRouter();
    const { data: barber, isLoading } = useBarber(barberId);
    const { mutateAsync: updateBarberAsync, isPending } = useUpdateBarber();

    const [selectedAvatarFile, setSelectedAvatarFile] = React.useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = React.useState<string | null>(null);

    const [formData, setFormData] = React.useState({
        name: "",
        email: "",
        specialization: "",
        experience: "",
        bio: "",
        status: "active" as "active" | "inactive",
    });

    // Populate form when barber data loads
    React.useEffect(() => {
        if (barber) {
            setFormData({
                name: barber.name || "",
                email: barber.email || "",
                specialization: barber.specialization || "",
                experience: String(barber.experience || ""),
                bio: barber.bio || "",
                status: barber.status || "active",
            });
        }
    }, [barber]);

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedAvatarFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const updateData: any = {
            name: formData.name,
            email: formData.email,
            specialization: formData.specialization,
            bio: formData.bio,
            status: formData.status,
            branchId: branchId,
        };

        if (formData.experience.trim()) {
            updateData.experience = formData.experience.trim();
        }

        try {
            if (selectedAvatarFile) {
                await barberService.uploadAvatar(barberId, selectedAvatarFile);
            }
            await updateBarberAsync({ id: barberId, data: updateData });
            router.push(`/branch/${branchId}/barbers/${barberId}`);
        } catch {
            // Toasts handled by axios / useUpdateBarber
        }
    };

    if (isLoading) {
        return <div className="p-10 text-center">Loading barber details...</div>;
    }

    return (
        <div className="space-y-4 sm:space-y-6 max-w-3xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <PageBreadcrumb pageTitle="Edit Barber" />
            </div>

            <form onSubmit={handleSubmit}>
                <ComponentCard title="Barber Information">
                    <div className="space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-6 pb-2 border-b border-gray-100 dark:border-gray-800">
                            <div className="relative w-32 h-32 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm dark:border-gray-800 flex-shrink-0">
                                {avatarPreview ? (
                                    <Image
                                        src={avatarPreview}
                                        alt={formData.name ? `Photo preview for ${formData.name}` : "Photo preview"}
                                        fill
                                        className="object-cover object-center"
                                        unoptimized
                                    />
                                ) : barber ? (
                                    <BarberAvatar
                                        avatar={barber.avatar}
                                        name={barber.name}
                                        size="lg"
                                        status={barber.status}
                                    />
                                ) : null}
                                <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer rounded-full">
                                    <PhotoIcon className="w-6 h-6 text-white" />
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleAvatarChange}
                                    />
                                </label>
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-gray-800 dark:text-white">Profile picture</h3>
                                <p className="text-xs text-gray-500 mt-1">PNG, JPG or WebP. Shown on the barber profile.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                            <div>
                                <Label>Full Name</Label>
                                <Input
                                    type="text"
                                    name="name"
                                    placeholder="Enter barber name"
                                    value={formData.name}
                                    onChange={handleChange}
                                />
                            </div>
                            <div>
                                <Label>Email</Label>
                                <Input
                                    type="email"
                                    name="email"
                                    placeholder="Enter email address"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                            <div>
                                <Label>Specialization</Label>
                                <Input
                                    type="text"
                                    name="specialization"
                                    placeholder="e.g. Hair Stylist, Beard Expert"
                                    value={formData.specialization}
                                    onChange={handleChange}
                                />
                            </div>
                            <div>
                                <Label>Experience (Years)</Label>
                                <Input
                                    type="number"
                                    name="experience"
                                    placeholder="e.g. 5"
                                    value={formData.experience}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div>
                            <Label>Status</Label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        <div>
                            <Label>Bio</Label>
                            <textarea
                                name="bio"
                                placeholder="Write a short bio about the barber..."
                                value={formData.bio}
                                onChange={handleChange}
                                rows={4}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all resize-none"
                            />
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                            <Button type="submit" loading={isPending}>
                                {isPending ? "Saving..." : "Save Changes"}
                            </Button>
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </ComponentCard>
            </form>
        </div>
    );
}
