"use client";
import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { Package as PackageIcon, Plus, Trash2, Edit3, Clock, DollarSign, AlertTriangle, Globe, ChevronRight, Check } from "lucide-react";
import toast from "react-hot-toast";
import { packageService, Package } from "@/services/package.service";
import { serviceService, Service } from "@/services/service.service";
import { useForm, SubmitHandler } from "react-hook-form";

export interface PackageFormData {
    name: string;
    description: string;
    price: number;
    services: string[];
}

export default function PackagesPage() {
    const [packages, setPackages] = useState<Package[]>([]);
    const [services, setServices] = useState<Service[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { isOpen, openModal: openCreateModalRaw, closeModal: closeCreateModalRaw } = useModal();
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
    const [hoveredPackage, setHoveredPackage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors },
    } = useForm<PackageFormData>({
        defaultValues: {
            name: "",
            description: "",
            price: 0,
            services: [],
        }
    });

    const selectedServices = watch("services") || [];

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [pkgsData, svcsData] = await Promise.all([
                packageService.getAll(),
                serviceService.getAll()
            ]);

            // Only globals for super admin dashboard
            setPackages(pkgsData.filter(p => p.isGlobal));
            setServices(svcsData.filter(s => s.isGlobal));
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to load data");
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        reset({
            name: "",
            description: "",
            price: 0,
            services: [],
        });
    };

    const openCreateModal = () => {
        resetForm();
        openCreateModalRaw();
    };

    const closeCreateModal = () => {
        closeCreateModalRaw();
        resetForm();
    };

    const handleCreate: SubmitHandler<PackageFormData> = async (data) => {
        if (data.services.length === 0) {
            toast.error("Please select at least one service");
            return;
        }
        setIsSubmitting(true);
        try {
            await packageService.create(data);
            toast.success("Package created successfully");
            closeCreateModal();
            loadData();
        } catch (error: any) {
            const message = error.response?.data?.message;
            toast.error(Array.isArray(message) ? message[0] : message || "Failed to create package");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdate: SubmitHandler<PackageFormData> = async (data) => {
        if (!selectedPackage) return;
        if (data.services.length === 0) {
            toast.error("Please select at least one service");
            return;
        }
        setIsSubmitting(true);
        try {
            await packageService.update(selectedPackage.id, data);
            toast.success("Package updated successfully");
            setEditModalOpen(false);
            resetForm();
            loadData();
        } catch (error: any) {
            const message = error.response?.data?.message;
            toast.error(Array.isArray(message) ? message[0] : message || "Failed to update package");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedPackage) return;
        setIsSubmitting(true);
        try {
            await packageService.delete(selectedPackage.id);
            toast.success("Package deleted successfully");
            setDeleteModalOpen(false);
            loadData();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to delete package");
        } finally {
            setIsSubmitting(false);
        }
    };

    const openEditModal = (pkg: Package) => {
        setSelectedPackage(pkg);
        setValue("name", pkg.name);
        setValue("description", pkg.description || "");
        setValue("price", pkg.price);
        setValue("services", pkg.services.map(s => s.id));
        setEditModalOpen(true);
    };

    const openDeleteModal = (pkg: Package) => {
        setSelectedPackage(pkg);
        setDeleteModalOpen(true);
    };

    const toggleService = (serviceId: string) => {
        const currentSelected = watch("services") || [];
        if (currentSelected.includes(serviceId)) {
            setValue("services", currentSelected.filter(id => id !== serviceId));
        } else {
            setValue("services", [...currentSelected, serviceId]);
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-6 2xl:p-10 flex items-center justify-center min-h-[500px]">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-500"></div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-6 2xl:p-10">
            <div className="mb-8">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                            <PackageIcon size={28} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Global Packages</h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium flex items-center gap-2">
                                <Globe size={14} />
                                {packages.length} package{packages.length !== 1 ? 's' : ''} available across all branches
                            </p>
                        </div>
                    </div>
                    <Button
                        onClick={openCreateModal}
                        startIcon={<Plus size={18} />}
                        className="shadow-lg shadow-brand-500/20 !py-3 !px-5"
                    >
                        Add Package
                    </Button>
                </div>
            </div>

            {packages.length === 0 ? (
                <div className="text-center py-32 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-2xl border border-gray-100 dark:border-gray-800">
                    <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl inline-block mb-6 shadow-2xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700">
                        <PackageIcon size={48} className="text-blue-500" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">No Global Packages Yet</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-6 font-medium max-w-sm mx-auto">
                        Create global packages by combining multiple services at a discounted price.
                    </p>
                    <Button onClick={openCreateModal} startIcon={<Plus size={18} />}>
                        Add First Package
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {packages.map((pkg) => {
                        const pkgId = pkg.id;
                        return (
                            <div
                                key={pkgId}
                                className="group relative bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 hover:border-blue-200 dark:hover:border-blue-500/30"
                                onMouseEnter={() => setHoveredPackage(pkgId!)}
                                onMouseLeave={() => setHoveredPackage(null)}
                            >
                                <div className="h-2 bg-gradient-to-r from-blue-500 to-blue-600"></div>

                                <div className="p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-500">
                                                <PackageIcon size={20} />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900 dark:text-white leading-tight">{pkg.name}</h3>
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-500">
                                                    <Globe size={10} /> Global
                                                </span>
                                            </div>
                                        </div>

                                        <div className={`flex items-center gap-1 transition-opacity ${hoveredPackage === pkgId ? 'opacity-100' : 'opacity-0'}`}>
                                            <button
                                                onClick={() => openEditModal(pkg)}
                                                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-blue-50 hover:text-blue-500 transition-all"
                                            >
                                                <Edit3 size={14} />
                                            </button>
                                            <button
                                                onClick={() => openDeleteModal(pkg)}
                                                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-error/10 hover:text-error transition-all"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>

                                    {pkg.description && (
                                        <p className="text-sm text-gray-500 mb-5 line-clamp-2">{pkg.description}</p>
                                    )}

                                    <div className="space-y-3 mb-6">
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Included Services</p>
                                        <div className="space-y-2">
                                            {pkg.services.map((svc) => (
                                                <div key={svc.id} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg border border-gray-100 dark:border-gray-700/50">
                                                    <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                                                    <span className="flex-1 truncate font-medium">{svc.name}</span>
                                                    <span className="text-xs text-gray-400">{svc.duration}m</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-lg bg-green-50 dark:bg-green-500/10 text-green-500">
                                                <DollarSign size={14} />
                                            </div>
                                            <span className="text-lg font-black text-gray-900 dark:text-white">{formatPrice(pkg.price)}</span>
                                        </div>
                                        <div className="text-xs font-bold text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md">
                                            {pkg.services.length} SERVICES
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Create Modal */}
            <Modal isOpen={isOpen} onClose={closeCreateModal} className="max-w-[550px] m-4 !p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-5">
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Plus size={20} />
                        </div>
                        Add Global Package
                    </h4>
                    <p className="text-blue-100 text-sm mt-1">Combine services into a special offer</p>
                </div>

                <form onSubmit={handleSubmit(handleCreate)} className="p-6 space-y-5 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 gap-5">
                        <div>
                            <Label>Package Name</Label>
                            <Input
                                type="text"
                                placeholder="e.g., Ultimate Shave & Cut"
                                {...register("name", {
                                    required: "Name is required",
                                    minLength: { value: 2, message: "Name must be at least 2 characters" }
                                })}
                                error={!!errors.name}
                                hint={errors.name?.message}
                            />
                        </div>

                        <div>
                            <Label>Description</Label>
                            <textarea
                                {...register("description", {
                                    maxLength: { value: 500, message: "Description must not exceed 500 characters" }
                                })}
                                placeholder="What makes this package special?"
                                className={`w-full h-20 rounded-lg border bg-white dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none resize-none ${errors.description ? 'border-error-500' : 'border-gray-200 dark:border-gray-700'}`}
                            />
                            {errors.description && (
                                <p className="mt-1 text-xs text-error-500 font-medium">{errors.description.message}</p>
                            )}
                        </div>

                        <div>
                            <Label>Total Package Price ($)</Label>
                            <Input
                                type="number"
                                step="0.01"
                                placeholder="45.00"
                                {...register("price", {
                                    required: "Price is required",
                                    min: { value: 0, message: "Price cannot be negative" },
                                    valueAsNumber: true
                                })}
                                error={!!errors.price}
                                hint={errors.price?.message}
                            />
                        </div>

                        <div>
                            <Label className="mb-3 block">Select Services</Label>
                            <div className="space-y-2 border border-gray-100 dark:border-gray-800 rounded-xl p-4 max-h-[300px] overflow-y-auto bg-gray-50/30 dark:bg-gray-900/30">
                                {services.length === 0 ? (
                                    <p className="text-sm text-gray-500 text-center py-4 italic">No global services available. Create services first.</p>
                                ) : (
                                    services.map((svc) => {
                                        const svcId = svc.id;
                                        const isSelected = selectedServices.includes(svcId);
                                        return (
                                            <div
                                                key={svcId}
                                                onClick={() => toggleService(svcId)}
                                                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${isSelected
                                                    ? 'bg-blue-50 border-blue-200 dark:bg-blue-500/10 dark:border-blue-500/30 ring-1 ring-blue-500/10'
                                                    : 'bg-white border-gray-100 hover:border-blue-200 dark:bg-gray-800 dark:border-gray-700 dark:hover:border-gray-600'
                                                    }`}
                                            >
                                                <div className={`h-5 w-5 rounded-md border flex items-center justify-center transition-all ${isSelected ? 'bg-blue-500 border-blue-500 text-white' : 'bg-transparent border-gray-300 dark:border-gray-600'
                                                    }`}>
                                                    {isSelected && <Check size={14} strokeWidth={4} />}
                                                </div>
                                                <div className="flex-1">
                                                    <p className={`text-sm font-bold ${isSelected ? 'text-blue-700 dark:text-blue-400' : 'text-gray-700 dark:text-gray-200'}`}>{svc.name}</p>
                                                    <p className="text-xs text-gray-500">{formatPrice(svc.price)} • {svc.duration} mins</p>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                            {errors.services && (
                                <p className="mt-1 text-xs text-error-500 font-medium">Please select at least one service</p>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800 sticky bottom-0 bg-white dark:bg-gray-900">
                        <Button type="button" variant="outline" className="w-full" onClick={closeCreateModal} disabled={isSubmitting}>
                            Cancel
                        </Button>
                        <Button type="submit" className="w-full shadow-lg shadow-blue-500/30 !bg-blue-500 hover:!bg-blue-600" loading={isSubmitting} disabled={services.length === 0}>
                            Create Package
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Modal */}
            <Modal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} className="max-w-[550px] m-4 !p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-gray-700 to-gray-800 px-6 py-5">
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Edit3 size={20} />
                        </div>
                        Edit Package
                    </h4>
                    <p className="text-gray-300 text-sm mt-1">Update <strong className="text-white">{selectedPackage?.name}</strong></p>
                </div>

                <form onSubmit={handleSubmit(handleUpdate)} className="p-6 space-y-5 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 gap-5">
                        <div>
                            <Label>Package Name</Label>
                            <Input
                                type="text"
                                placeholder="Package name"
                                {...register("name", {
                                    required: "Name is required",
                                    minLength: { value: 2, message: "Name must be at least 2 characters" }
                                })}
                                error={!!errors.name}
                                hint={errors.name?.message}
                            />
                        </div>

                        <div>
                            <Label>Description</Label>
                            <textarea
                                {...register("description", {
                                    maxLength: { value: 500, message: "Description must not exceed 500 characters" }
                                })}
                                placeholder="Update description..."
                                className={`w-full h-20 rounded-lg border bg-white dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none resize-none ${errors.description ? 'border-error-500' : 'border-gray-200 dark:border-gray-700'}`}
                            />
                            {errors.description && (
                                <p className="mt-1 text-xs text-error-500 font-medium">{errors.description.message}</p>
                            )}
                        </div>

                        <div>
                            <Label>Price ($)</Label>
                            <Input
                                type="number"
                                step="0.01"
                                {...register("price", {
                                    required: "Price is required",
                                    min: { value: 0, message: "Price cannot be negative" },
                                    valueAsNumber: true
                                })}
                                error={!!errors.price}
                                hint={errors.price?.message}
                            />
                        </div>

                        <div>
                            <Label className="mb-3 block">Included Services</Label>
                            <div className="space-y-2 border border-gray-100 dark:border-gray-800 rounded-xl p-4 max-h-[300px] overflow-y-auto bg-gray-50/30 dark:bg-gray-900/30">
                                {services.map((svc) => {
                                    const svcId = svc.id;
                                    const isSelected = selectedServices.includes(svcId);
                                    return (
                                        <div
                                            key={svcId}
                                            onClick={() => toggleService(svcId)}
                                            className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${isSelected
                                                ? 'bg-blue-50 border-blue-200 dark:bg-blue-500/10 dark:border-blue-500/30 ring-1 ring-blue-500/10'
                                                : 'bg-white border-gray-100 hover:border-blue-200 dark:bg-gray-800 dark:border-gray-700 dark:hover:border-gray-600'
                                                }`}
                                        >
                                            <div className={`h-5 w-5 rounded-md border flex items-center justify-center transition-all ${isSelected ? 'bg-blue-500 border-blue-500 text-white' : 'bg-transparent border-gray-300 dark:border-gray-600'
                                                }`}>
                                                {isSelected && <Check size={14} strokeWidth={4} />}
                                            </div>
                                            <div className="flex-1">
                                                <p className={`text-sm font-bold ${isSelected ? 'text-blue-700 dark:text-blue-400' : 'text-gray-700 dark:text-gray-200'}`}>{svc.name}</p>
                                                <p className="text-xs text-gray-500">{formatPrice(svc.price)} • {svc.duration} mins</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800 sticky bottom-0 bg-white dark:bg-gray-900">
                        <Button type="button" variant="outline" className="w-full" onClick={() => setEditModalOpen(false)} disabled={isSubmitting}>
                            Cancel
                        </Button>
                        <Button type="submit" className="w-full" loading={isSubmitting}>
                            Save Changes
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Delete Modal */}
            <Modal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} className="max-w-[420px] !p-0" showCloseButton={false}>
                <div className="rounded-3xl overflow-hidden">
                    <div className="bg-error-600 px-6 py-5">
                        <h4 className="text-xl font-bold text-white flex items-center gap-3">
                            <div className="p-2 bg-white/20 rounded-lg">
                                <AlertTriangle size={20} />
                            </div>
                            Delete Package
                        </h4>
                        <p className="text-red-100 text-sm mt-1">This action cannot be undone</p>
                    </div>
                    <div className="p-6 bg-white dark:bg-gray-900">
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            Are you sure you want to delete <strong className="text-gray-900 dark:text-white">{selectedPackage?.name}</strong>?
                            This will remove it from all branches.
                        </p>

                        <div className="flex gap-3">
                            <Button variant="outline" className="w-full" onClick={() => setDeleteModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button
                                className="w-full !bg-error hover:!bg-error/90"
                                onClick={handleDelete}
                                loading={isSubmitting}
                            >
                                Delete
                            </Button>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
