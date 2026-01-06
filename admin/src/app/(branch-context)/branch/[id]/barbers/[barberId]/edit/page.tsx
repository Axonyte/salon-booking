"use client";

import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import { useBarber, useUpdateBarber } from "@/hooks/api/useBarberQueries";
import { useParams, useRouter } from "next/navigation";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";

export default function EditBarber() {
    const params = useParams();
    const branchId = params?.id as string;
    const barberId = params?.barberId as string;
    const router = useRouter();
    const { data: barber, isLoading } = useBarber(barberId);
    const { mutate: updateBarber, isPending } = useUpdateBarber();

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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Prepare data - convert experience to number if provided
        const updateData: any = {
            name: formData.name,
            email: formData.email,
            specialization: formData.specialization,
            bio: formData.bio,
            status: formData.status,
            branchId: branchId, // Ensure branchId is maintained
        };

        // Only add experience if it's a valid number
        if (formData.experience) {
            const expNum = parseInt(formData.experience, 10);
            if (!isNaN(expNum)) {
                updateData.experience = expNum;
            }
        }

        updateBarber({ id: barberId, data: updateData }, {
            onSuccess: () => {
                router.push(`/branch/${branchId}/barbers/${barberId}`);
            }
        });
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
