"use client";
import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { Scissors, Plus, Trash2, Edit3, Clock, DollarSign, AlertTriangle, Globe, Package } from "lucide-react";
import toast from "react-hot-toast";
import { serviceService, Service } from "@/services/service.service";
import { useForm, SubmitHandler } from "react-hook-form";

export interface ServiceFormData {
    name: string;
    description: string;
    price: number;
    duration: number;
}

export default function ServicesPage() {
    const [services, setServices] = useState<Service[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { isOpen, openModal: openCreateModalRaw, closeModal: closeCreateModalRaw } = useModal();
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedService, setSelectedService] = useState<Service | null>(null);
    const [hoveredService, setHoveredService] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        formState: { errors },
    } = useForm<ServiceFormData>({
        defaultValues: {
            name: "",
            description: "",
            price: 0,
            duration: 30,
        }
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const data = await serviceService.getAll();
            const globalServices = data.filter(s => s.isGlobal);
            setServices(globalServices);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to load services");
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        reset({
            name: "",
            description: "",
            price: 0,
            duration: 30,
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

    const handleCreate: SubmitHandler<ServiceFormData> = async (data) => {
        setIsSubmitting(true);
        try {
            await serviceService.create({
                ...data,
                description: data.description || "",
            });
            toast.success("Service created successfully");
            closeCreateModal();
            loadData();
        } catch (error: any) {
            const message = error.response?.data?.message;
            toast.error(Array.isArray(message) ? message[0] : message || "Failed to create service");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdate: SubmitHandler<ServiceFormData> = async (data) => {
        if (!selectedService) return;
        setIsSubmitting(true);
        try {
            await serviceService.update(selectedService.id, {
                ...data,
                description: data.description || "",
            });
            toast.success("Service updated successfully");
            setEditModalOpen(false);
            resetForm();
            loadData();
        } catch (error: any) {
            const message = error.response?.data?.message;
            toast.error(Array.isArray(message) ? message[0] : message || "Failed to update service");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedService) return;
        setIsSubmitting(true);
        try {
            await serviceService.delete(selectedService.id);
            toast.success("Service deleted successfully");
            setDeleteModalOpen(false);
            loadData();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to delete service");
        } finally {
            setIsSubmitting(false);
        }
    };

    const openEditModal = (service: Service) => {
        setSelectedService(service);
        setValue("name", service.name);
        setValue("description", service.description || "");
        setValue("price", service.price);
        setValue("duration", service.duration);
        setEditModalOpen(true);
    };

    const openDeleteModal = (service: Service) => {
        setSelectedService(service);
        setDeleteModalOpen(true);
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
                        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                            <Scissors size={28} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Global Services</h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium flex items-center gap-2">
                                <Globe size={14} />
                                {services.length} service{services.length !== 1 ? 's' : ''} available across all branches
                            </p>
                        </div>
                    </div>
                    <Button
                        onClick={openCreateModal}
                        startIcon={<Plus size={18} />}
                        className="shadow-lg shadow-brand-500/20 !py-3 !px-5"
                    >
                        Add Service
                    </Button>
                </div>
            </div>

            {services.length === 0 ? (
                <div className="text-center py-32 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-2xl border border-gray-100 dark:border-gray-800">
                    <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl inline-block mb-6 shadow-2xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700">
                        <Package size={48} className="text-purple-500" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">No Global Services Yet</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-6 font-medium max-w-sm mx-auto">
                        Create global services that will be available across all branches.
                    </p>
                    <Button onClick={openCreateModal} startIcon={<Plus size={18} />}>
                        Add First Service
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {services.map((service) => {
                        const serviceId = service.id;
                        return (
                            <div
                                key={serviceId}
                                className={`group relative bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/10 hover:border-purple-200 dark:hover:border-purple-500/30`}
                                onMouseEnter={() => setHoveredService(serviceId!)}
                                onMouseLeave={() => setHoveredService(null)}
                            >
                                <div className="h-2 bg-gradient-to-r from-purple-500 to-purple-600"></div>

                                <div className="p-5">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-12 w-12 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center text-purple-500">
                                                <Scissors size={20} />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900 dark:text-white">{service.name}</h3>
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-purple-500">
                                                    <Globe size={10} /> Global
                                                </span>
                                            </div>
                                        </div>

                                        <div className={`flex items-center gap-1 transition-opacity ${hoveredService === serviceId ? 'opacity-100' : 'opacity-0'}`}>
                                            <button
                                                onClick={() => openEditModal(service)}
                                                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-purple-50 hover:text-purple-500 transition-all"
                                            >
                                                <Edit3 size={14} />
                                            </button>
                                            <button
                                                onClick={() => openDeleteModal(service)}
                                                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-error/10 hover:text-error transition-all"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>

                                    {service.description && (
                                        <p className="text-sm text-gray-500 mb-4 line-clamp-2">{service.description}</p>
                                    )}

                                    <div className="flex items-center gap-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-lg bg-green-50 dark:bg-green-500/10 text-green-500">
                                                <DollarSign size={14} />
                                            </div>
                                            <span className="text-sm font-bold text-gray-900 dark:text-white">{formatPrice(service.price)}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-500">
                                                <Clock size={14} />
                                            </div>
                                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{service.duration} mins</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Create Modal */}
            <Modal isOpen={isOpen} onClose={closeCreateModal} className="max-w-[500px] m-4 !p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-5">
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Plus size={20} />
                        </div>
                        Add Global Service
                    </h4>
                    <p className="text-purple-100 text-sm mt-1">This service will be available across all branches</p>
                </div>

                <form onSubmit={handleSubmit(handleCreate)} className="p-6 space-y-5">
                    <div>
                        <Label>Service Name</Label>
                        <Input
                            type="text"
                            placeholder="e.g., Haircut"
                            {...register("name", {
                                required: "Name is required",
                                minLength: { value: 2, message: "Name must be at least 2 characters" },
                                maxLength: { value: 100, message: "Name must not exceed 100 characters" }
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
                            placeholder="Brief description of the service..."
                            className={`w-full h-24 rounded-lg border bg-white dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none resize-none ${errors.description ? 'border-error-500' : 'border-gray-200 dark:border-gray-700'}`}
                        />
                        {errors.description && (
                            <p className="mt-1 text-xs text-error-500 font-medium">{errors.description.message}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>Price ($)</Label>
                            <Input
                                type="number"
                                step="0.01"
                                placeholder="25.00"
                                {...register("price", {
                                    required: "Price is required",
                                    min: { value: 0, message: "Price cannot be negative" },
                                    max: { value: 100000, message: "Price cannot exceed 100,000" },
                                    valueAsNumber: true
                                })}
                                error={!!errors.price}
                                hint={errors.price?.message}
                            />
                        </div>
                        <div>
                            <Label>Duration (mins)</Label>
                            <Input
                                type="number"
                                placeholder="30"
                                {...register("duration", {
                                    required: "Duration is required",
                                    min: { value: 1, message: "Duration must be at least 1 minute" },
                                    max: { value: 480, message: "Duration cannot exceed 480 minutes" },
                                    valueAsNumber: true
                                })}
                                error={!!errors.duration}
                                hint={errors.duration?.message}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                        <Button type="button" variant="outline" className="w-full" onClick={closeCreateModal} disabled={isSubmitting}>
                            Cancel
                        </Button>
                        <Button type="submit" className="w-full" loading={isSubmitting}>
                            Create Service
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Modal */}
            <Modal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} className="max-w-[500px] m-4 !p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-gray-700 to-gray-800 px-6 py-5">
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Edit3 size={20} />
                        </div>
                        Edit Service
                    </h4>
                    <p className="text-gray-300 text-sm mt-1">Update <strong className="text-white">{selectedService?.name}</strong></p>
                </div>

                <form onSubmit={handleSubmit(handleUpdate)} className="p-6 space-y-5">
                    <div>
                        <Label>Service Name</Label>
                        <Input
                            type="text"
                            placeholder="e.g., Haircut"
                            {...register("name", {
                                required: "Name is required",
                                minLength: { value: 2, message: "Name must be at least 2 characters" },
                                maxLength: { value: 100, message: "Name must not exceed 100 characters" }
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
                            placeholder="Brief description of the service..."
                            className={`w-full h-24 rounded-lg border bg-white dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none resize-none ${errors.description ? 'border-error-500' : 'border-gray-200 dark:border-gray-700'}`}
                        />
                        {errors.description && (
                            <p className="mt-1 text-xs text-error-500 font-medium">{errors.description.message}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>Price ($)</Label>
                            <Input
                                type="number"
                                step="0.01"
                                placeholder="25.00"
                                {...register("price", {
                                    required: "Price is required",
                                    min: { value: 0, message: "Price cannot be negative" },
                                    max: { value: 100000, message: "Price cannot exceed 100,000" },
                                    valueAsNumber: true
                                })}
                                error={!!errors.price}
                                hint={errors.price?.message}
                            />
                        </div>
                        <div>
                            <Label>Duration (mins)</Label>
                            <Input
                                type="number"
                                placeholder="30"
                                {...register("duration", {
                                    required: "Duration is required",
                                    min: { value: 1, message: "Duration must be at least 1 minute" },
                                    max: { value: 480, message: "Duration cannot exceed 480 minutes" },
                                    valueAsNumber: true
                                })}
                                error={!!errors.duration}
                                hint={errors.duration?.message}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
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
                            Delete Service
                        </h4>
                        <p className="text-red-100 text-sm mt-1">This action cannot be undone</p>
                    </div>
                    <div className="p-6 bg-white dark:bg-gray-900">
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            Are you sure you want to delete <strong className="text-gray-900 dark:text-white">{selectedService?.name}</strong>?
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
