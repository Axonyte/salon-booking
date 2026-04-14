"use client";

import React from "react";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { useBranch } from "@/hooks/useBranches";
import ComponentCard from "@/components/common/ComponentCard";
import { TimeIcon, ListIcon, PhotoIcon, LockIcon } from "@/icons";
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
import { formatBarberWorkingHoursSummary } from "@/utils/barberWorkingHours";
import { useAmountDisplay } from "@/context/AmountDisplayContext";
import { useI18n } from "@/i18n/I18nProvider";

export default function BarberProfile() {
    const { t } = useI18n();
    const params = useParams();
    const branchId = params?.id as string;
    const barberId = params?.barberId as string;
    const { data: barber, isLoading, isError } = useBarber(barberId);
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? t("dashboard.branchFallback");
    const { data: services } = useServices(branchId);
    const { mutate: resetPassword, isPending: isResetting } = useResetBarberPassword();
    const { mutate: updateBarber, isPending: isUpdating } = useUpdateBarber();
    const [newPassword, setNewPassword] = React.useState("");

    const { data: profile } = useProfile();
    const isSuperAdmin = profile?.role === "SUPER_ADMIN";

    const [deleteModal, setDeleteModal] = React.useState<{
        isOpen: boolean;
        serviceId: string | null;
    }>({ isOpen: false, serviceId: null });

    const [isAddServiceModalOpen, setIsAddServiceModalOpen] = React.useState(false);
    const { formatAmount } = useAmountDisplay();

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
        return <div className="p-10 text-center">{t("barberProfile.loading")}</div>;
    }

    if (isError || !barber) {
        return <div className="p-10 text-center text-red-500">{t("barberProfile.loadError")}</div>;
    }

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto">
            <PageBreadcrumb
                pageTitle={t("barberProfile.title", { name: barber.name })}
                subtitle={t("barberProfile.subtitle")}
                items={[
                    branchHomeSegment(branchId, branchName),
                    { label: t("barberProfile.backBarbers"), href: `/branch/${branchId}/barbers` },
                ]}
                actions={
                    <Link
                        href={`/branch/${branchId}/barbers/${barberId}/edit`}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-300 dark:hover:bg-white/5 transition-colors shadow-sm"
                    >
                        <Pencil size={16} />
                        {t("barberProfile.editProfile")}
                    </Link>
                }
            />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                {/* Left - Profile Header & Bio */}
                <div className="xl:col-span-1 space-y-6">
                    <ComponentCard title={t("barberProfile.basicInfo")}>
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
                                    <span className="text-xs text-gray-400 uppercase font-bold">{t("barberProfile.email")}</span>
                                    <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{barber.email}</span>
                                </div>
                                <div className="flex justify-between items-center px-4 group/item">
                                    <span className="text-xs text-gray-400 uppercase font-bold">{t("barberProfile.experience")}</span>
                                    <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{barber.experience || t("barberProfile.notSet")}</span>
                                </div>
                            </div>
                        </div>
                    </ComponentCard>

                    <ComponentCard title={t("barberProfile.accountSecurity")}>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-xl text-orange-600 dark:bg-orange-500/10 mb-4">
                                <LockIcon className="w-5 h-5" />
                                <p className="text-xs font-medium">{t("barberProfile.resetLoginPassword")}</p>
                            </div>

                            <div>
                                <Label>{t("barberProfile.newPassword")}</Label>
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <Input
                                            type="text"
                                            placeholder={t("barberProfile.generateOrEnter")}
                                            value={newPassword}
                                            onChange={(e: any) => setNewPassword(e.target.value)}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={generatePassword}
                                        className="px-3 py-2 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 transition-colors"
                                    >
                                        {t("barberProfile.generateShort")}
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
                                        {t("barberProfile.resetting")}
                                    </>
                                ) : t("barberProfile.resetPassword")}
                            </button>
                            <p className="text-[10px] text-gray-400 text-center italic">{t("barberProfile.resetHint")}</p>
                        </div>
                    </ComponentCard>

                    <ComponentCard title={t("barberProfile.aboutBio")}>
                        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                            {barber.bio}
                        </p>
                    </ComponentCard>
                </div>


                {/* Right - Details, Services, Gallery */}
                <div className="xl:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <ComponentCard title={t("barberProfile.workingHours")}>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-brand-50 rounded-xl text-brand-500 dark:bg-brand-500/10">
                                    <TimeIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-800 dark:text-white">{t("barberProfile.dailySchedule")}</p>
                                    <p className="text-xs text-gray-500">{formatBarberWorkingHoursSummary(barber.workingHours)}</p>
                                </div>
                            </div>
                        </ComponentCard>

                        <ComponentCard title={t("barberProfile.expertise")}>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-green-50 rounded-xl text-green-500 dark:bg-green-500/10">
                                    <ListIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-800 dark:text-white">{t("barberProfile.specializationsCount", { count: barber.services?.length ?? 0 })}</p>
                                    <p className="text-xs text-gray-500">{t("barberProfile.qualifiedProvider")}</p>
                                </div>
                            </div>
                        </ComponentCard>
                    </div>

                    <ComponentCard 
                        title={t("barberProfile.servicesOffered")}
                        headerAction={isSuperAdmin && (
                            <button
                                onClick={() => setIsAddServiceModalOpen(true)}
                                className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-500 hover:bg-brand-500 hover:text-white transition-all shadow-sm"
                                title={t("barberProfile.addService")}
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
                                                <span className="text-sm text-gray-400 italic">{t("barberProfile.serviceNotFound", { id: serviceId })}</span>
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
                                                            {formatAmount(Number(service.price))}
                                                        </span>
                                                        <span className="flex items-center gap-1 text-gray-500">
                                                            <TimeIcon className="w-3.5 h-3.5" />
                                                            {t("barberProfile.mins", { value: service.duration })}
                                                        </span>
                                                    </div>
                                                </div>
                                                {isSuperAdmin && (
                                                    <button
                                                        onClick={() => handleConfirmDelete(serviceId)}
                                                        className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                                                        title={t("barberProfile.removeService")}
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
                                    <p className="text-sm text-gray-400 italic">{t("barberProfile.noServicesAssigned")}</p>
                                </div>
                            )}
                        </div>
                    </ComponentCard>

                    <ComponentCard title={t("barberProfile.workGallery")}>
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
                                    <p className="text-xs text-gray-400 italic">{t("barberProfile.noGalleryImages")}</p>
                                </div>
                            )}
                        </div>
                    </ComponentCard>
                </div>
            </div>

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
                        {t("barberProfile.removeServiceTitle")}
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
                        {t("barberProfile.removeServiceConfirm")}
                    </p>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            className="flex-1"
                            onClick={() => setDeleteModal({ isOpen: false, serviceId: null })}
                        >
                            {t("barberProfile.no")}
                        </Button>
                        <Button
                            className="flex-1 bg-red-500 hover:bg-red-600 border-red-500 hover:border-red-600 text-white font-bold"
                            onClick={executeDelete}
                            loading={isUpdating}
                        >
                            {t("barberProfile.yes")}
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
                            {t("barberProfile.addServiceTitle")}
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
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{formatAmount(Number(service.price))} • {service.duration} mins</p>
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
                                <p className="text-sm text-gray-400 italic">{t("barberProfile.noMoreServices")}</p>
                            </div>
                        )}
                    </div>

                    <div className="mt-8">
                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => setIsAddServiceModalOpen(false)}
                        >
                            {t("barberProfile.assignAdminCancel")}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
