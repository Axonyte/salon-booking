"use client";

import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import { UserCircleIcon, TimeIcon, ListIcon, PhotoIcon, LockIcon, PencilIcon, TrashBinIcon } from "@/icons";
import { useBarber, useResetBarberPassword, useUpdateBarber } from "@/hooks/api/useBarberQueries";
import { useServices } from "@/hooks/api/useServiceQueries";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Badge from "@/components/ui/badge/Badge";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import BarberAvatar from "@/components/barbers/BarberAvatar";
import SignedImage from "@/components/common/SignedImage";
import { Modal } from "@/components/ui/modal";
import { useProfile } from "@/hooks/useProfile";
import Button from "@/components/ui/button/Button";
import { Pencil, Trash2, Plus } from "lucide-react";

export default function BarberProfile() {
    const params = useParams();
    const branchId = params?.id as string;
    const barberId = params?.barberId as string;
    const { data: barber, isLoading, isError } = useBarber(barberId);
    const { data: services } = useServices(branchId);
    const { mutate: resetPassword, isPending: isResetting } = useResetBarberPassword();
    const { mutate: updateBarber, isPending: isUpdating } = useUpdateBarber();
    const [newPassword, setNewPassword] = React.useState("");

    const { data: profile } = useProfile();
    const isSuperAdmin = profile?.role === "SUPER_ADMIN";

    const [editModal, setEditModal] = React.useState<{
        isOpen: boolean;
        field: 'email' | 'experience' | null;
        value: string;
    }>({ isOpen: false, field: null, value: "" });

    const [deleteModal, setDeleteModal] = React.useState<{
        isOpen: boolean;
        serviceId: string | null;
    }>({ isOpen: false, serviceId: null });

    const [isAddServiceModalOpen, setIsAddServiceModalOpen] = React.useState(false);

    const handleEditField = (field: 'email' | 'experience', initialValue: any) => {
        setEditModal({
            isOpen: true,
            field,
            value: initialValue?.toString() || ''
        });
    };

    const handleSaveEdit = async () => {
        if (!barber || !editModal.field) return;
        updateBarber({
            id: barberId,
            data: { [editModal.field]: editModal.value }
        }, {
            onSuccess: () => {
                setEditModal({ isOpen: false, field: null, value: "" });
            }
        });
    };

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

    const handleConfirmDelete = (serviceId: string) => {
        setDeleteModal({ isOpen: true, serviceId });
    };

    const executeDelete = () => {
        if (!barber || !deleteModal.serviceId) return;
        const updatedServices = (barber.services || []).filter((id: string) => id !== deleteModal.serviceId);
        updateBarber({
            id: barberId,
            data: { services: updatedServices }
        }, {
            onSuccess: () => {
                setDeleteModal({ isOpen: false, serviceId: null });
            }
        });
    };

    const handleAddService = (serviceId: string) => {
        if (!barber) return;
        const currentServices = barber.services || [];
        if (currentServices.includes(serviceId)) return;
        
        updateBarber({
            id: barberId,
            data: { services: [...currentServices, serviceId] }
        }, {
            onSuccess: () => {
                setIsAddServiceModalOpen(false);
            }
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
                    <Pencil size={16} />
                    Edit Profile
                </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                {/* Left - Profile Header & Bio */}
                <div className="xl:col-span-1 space-y-6">
                    <ComponentCard title="Basic Info">
                        <div className="flex flex-col items-center py-6">
                            <BarberAvatar
                                avatar={barber.avatar}
                                name={barber.name}
                                size="lg"
                                status={barber.status}
                                className="mb-4"
                            />
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white">{barber.name}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{barber.specialization}</p>
                            <div className="mt-3">
                                <Badge color={barber.status === "active" ? "success" : "light"}>{barber.status}</Badge>
                            </div>

                            <div className="w-full mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 space-y-4">
                                <div className="flex justify-between items-center px-4 group/item">
                                    <span className="text-xs text-gray-400 uppercase font-bold">Email</span>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{barber.email}</span>
                                        {isSuperAdmin && (
                                            <button 
                                                onClick={() => handleEditField('email', barber.email)}
                                                className="p-1 text-gray-400 hover:text-brand-500 rounded-lg hover:bg-brand-50 transition-colors"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <div className="flex justify-between items-center px-4 group/item">
                                    <span className="text-xs text-gray-400 uppercase font-bold">Experience</span>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{barber.experience || "Not set"}</span>
                                        {isSuperAdmin && (
                                            <button 
                                                onClick={() => handleEditField('experience', barber.experience)}
                                                className="p-1 text-gray-400 hover:text-brand-500 rounded-lg hover:bg-brand-50 transition-colors"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                        )}
                                    </div>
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

                    <ComponentCard 
                        title="Services Offered"
                        headerAction={isSuperAdmin && (
                            <button
                                onClick={() => setIsAddServiceModalOpen(true)}
                                className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-500 hover:bg-brand-500 hover:text-white transition-all shadow-sm"
                                title="Add service"
                            >
                                <Plus size={18} />
                            </button>
                        )}
                    >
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
                                                    </div>
                                                    {service.description && (
                                                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 mb-2">{service.description}</p>
                                                    )}
                                                    <div className="flex items-center gap-4 text-xs">
                                                        <span className="flex items-center gap-1 text-green-600 font-bold">
                                                            
                                                            {service.price}
                                                        </span>
                                                        <span className="flex items-center gap-1 text-gray-500">
                                                            <TimeIcon className="w-3.5 h-3.5" />
                                                            {service.duration} mins
                                                        </span>
                                                    </div>
                                                </div>
                                                {isSuperAdmin && (
                                                    <button
                                                        onClick={() => handleConfirmDelete(serviceId)}
                                                        className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                                                        title="Remove service"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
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
                                    <SignedImage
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

            {/* Edit Modal */}
            <Modal isOpen={editModal.isOpen} onClose={() => setEditModal(prev => ({ ...prev, isOpen: false }))}>
                <div className="p-6 relative text-center sm:text-left h-full flex flex-col justify-between">
                    <div>
                        <h4 className="text-xl font-bold text-gray-900 dark:text-white capitalize tracking-widest">
                            Edit {editModal.field}
                        </h4>
                        <div className="mt-8">
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 capitalize">
                                {editModal.field}
                            </label>
                            <input
                                type={editModal.field === 'email' ? 'email' : 'text'}
                                value={editModal.value}
                                onChange={(e) => setEditModal(prev => ({ ...prev, value: e.target.value }))}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-gray-50/50 dark:bg-gray-800/50 outline-none text-gray-800 dark:text-white font-medium transition-all"
                                placeholder={`Enter ${editModal.field}`}
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-8">
                        <Button
                            variant="outline"
                            onClick={() => setEditModal(prev => ({ ...prev, isOpen: false }))}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSaveEdit}
                            loading={isUpdating}
                        >
                            Save Changes
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={deleteModal.isOpen}
                onClose={() => setDeleteModal({ isOpen: false, serviceId: null })}
                className="max-w-[400px]"
            >
                <div className="p-6 text-center">
                    <div className="w-16 h-16 bg-red-50 dark:bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                        <Trash2 size={32} />
                    </div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2 tracking-widest uppercase">
                        Remove Service
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
                        Are you sure you want to remove this service?
                    </p>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            className="flex-1"
                            onClick={() => setDeleteModal({ isOpen: false, serviceId: null })}
                        >
                            No
                        </Button>
                        <Button
                            className="flex-1 bg-red-500 hover:bg-red-600 border-red-500 hover:border-red-600 text-white font-bold"
                            onClick={executeDelete}
                            loading={isUpdating}
                        >
                            Yes
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Add Service Modal */}
            <Modal
                isOpen={isAddServiceModalOpen}
                onClose={() => setIsAddServiceModalOpen(false)}
                className="max-w-[500px]"
            >
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h4 className="text-xl font-bold text-gray-900 dark:text-white tracking-widest uppercase">
                            Add Service
                        </h4>
                    </div>

                    <div className="max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {services && services.filter((s: any) => !barber.services?.includes(s.id)).length > 0 ? (
                            <div className="space-y-3">
                                {services
                                    .filter((s: any) => !barber.services?.includes(s.id))
                                    .map((service: any) => (
                                        <button
                                            key={service.id}
                                            onClick={() => handleAddService(service.id)}
                                            className="w-full text-left p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-brand-500 hover:bg-brand-50/30 dark:hover:bg-brand-500/10 transition-all flex items-center justify-between group"
                                        >
                                            <div>
                                                <h5 className="text-sm font-bold text-gray-800 dark:text-white group-hover:text-brand-600 transition-colors">{service.name}</h5>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{service.price} • {service.duration} mins</p>
                                            </div>
                                            <div className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center text-gray-400 group-hover:bg-brand-500 group-hover:text-white transition-all shadow-sm">
                                                <Plus size={16} />
                                            </div>
                                        </button>
                                    ))}
                            </div>
                        ) : (
                            <div className="py-10 text-center bg-gray-50 dark:bg-white/5 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
                                <ListIcon className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                                <p className="text-sm text-gray-400 italic">No more services available to add.</p>
                            </div>
                        )}
                    </div>

                    <div className="mt-8">
                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => setIsAddServiceModalOpen(false)}
                        >
                            Cancel
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
