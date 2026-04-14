"use client";
import React, { use, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Button from "@/components/ui/button/Button";
import { UserCircle, Mail, Phone, Calendar, ArrowLeft, ShieldCheck, ShieldAlert, Clock, History, Ban, CheckCircle, Pencil } from "lucide-react";
import Link from "next/link";
import { useCustomer, useCustomerBookings, useUpdateCustomerStatus, useUpdateCustomer } from "@/hooks/useCustomers";
import { format } from "date-fns";
import SignedAvatar from "@/components/common/SignedAvatar";
import { Modal } from "@/components/ui/modal";
import { useProfile } from "@/hooks/useProfile";
import { useI18n } from "@/i18n/I18nProvider";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function CustomerDetailPage({ params }: PageProps) {
    const { t } = useI18n();
    const { id } = use(params);

    const { data: customer, isLoading: isLoadingCustomer } = useCustomer(id);
    const { data: bookings = [], isLoading: isLoadingBookings } = useCustomerBookings(id);
    const updateStatusMutation = useUpdateCustomerStatus();
    const updateCustomerMutation = useUpdateCustomer();

    const { data: profile } = useProfile();
    const isSuperAdmin = profile?.role === "SUPER_ADMIN";

    const [editModal, setEditModal] = useState<{
        isOpen: boolean;
        field: 'email' | 'phone' | null;
        value: string;
    }>({ isOpen: false, field: null, value: "" });

    const handleEditField = (field: 'email' | 'phone', initialValue: string) => {
        setEditModal({
            isOpen: true,
            field,
            value: initialValue || ''
        });
    };

    const handleSaveEdit = async () => {
        if (!customer || !editModal.field) return;
        try {
            await updateCustomerMutation.mutateAsync({
                id: customer.id,
                data: { [editModal.field]: editModal.value }
            });
            setEditModal({ isOpen: false, field: null, value: "" });
        } catch (error) {
            // Error handling is managed by the hook's toast
        }
    };

    const handleToggleStatus = async () => {
        if (!customer) return;
        await updateStatusMutation.mutateAsync({
            id: customer.id,
            isActive: !customer.isActive,
        });
    };

    if (isLoadingCustomer) {
        return (
            <div className="w-full flex items-center justify-center min-h-[500px]">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-500"></div>
            </div>
        );
    }

    if (!customer) {
        return (
            <div className="w-full">
                <Link href="/customers" aria-label={t("common.goBack")} className="inline-flex items-center text-brand-500 mb-6 font-bold">
                    <ArrowLeft size={20} />
                </Link>
                <div className="text-center py-32 bg-white/50 rounded-2xl border border-dashed border-gray-100 font-medium text-gray-400">
                    {t("customers.notFound")}
                </div>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="mb-10">
                <Link href="/customers" aria-label={t("common.goBack")} className="inline-flex items-center text-brand-500 hover:text-brand-600 transition-colors mb-6 font-bold group">
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                </Link>
                <PageBreadcrumb
                pageTitle={customer.name}
                items={[{ label: t("customers.title"), href: "/customers" }]}
            />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Customer Info Card */}
                <div className="lg:col-span-1 space-y-8">
                    <ComponentCard title={t("customers.profileCardTitle")} className="!rounded-2xl !bg-white/80 backdrop-blur-xl border-gray-100/30 shadow-2xl shadow-gray-200/20 overflow-hidden">
                        <div className="space-y-6 relative">
                            <div className="text-center pt-4">
                                <SignedAvatar
                                    avatar={customer.avatar}
                                    name={customer.name}
                                    size="lg"
                                    className="mx-auto mb-4 border-4 border-white dark:border-gray-800 shadow-2xl shadow-brand-500/40"
                                />
                                <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight mb-1">{customer.name}</h3>
                                <span className={`inline-flex rounded-full py-1 px-4 text-[10px] font-black uppercase tracking-widest ${customer.isActive !== false ? 'bg-success/10 text-success border border-success/20' : 'bg-error/10 text-error border border-error/20'}`}>
                                    {customer.isActive !== false ? t("customers.activeAccount") : t("customers.bannedAccount")}
                                </span>
                            </div>

                            <div className="space-y-4 pt-6 border-t border-gray-50 dark:border-gray-800">
                                <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-400">
                                        <Mail size={18} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] text-gray-400 mb-0.5 uppercase tracking-widest font-bold">{t("customers.emailAddress")}</p>
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-sm text-gray-700 dark:text-gray-300 font-medium truncate">{customer.email}</p>
                                            {isSuperAdmin && (
                                                <button 
                                                    onClick={() => handleEditField('email', customer.email)}
                                                    className="p-1 text-gray-400 hover:text-brand-500 rounded-lg hover:bg-brand-50/50 transition-colors"
                                                >
                                                    <Pencil size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-400">
                                        <Phone size={18} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[10px] text-gray-400 mb-0.5 uppercase tracking-widest font-bold">{t("customers.phoneNumber")}</p>
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">{customer.phone || t("customers.notProvided")}</p>
                                            {isSuperAdmin && (
                                                <button 
                                                    onClick={() => handleEditField('phone', customer.phone || '')}
                                                    className="p-1 text-gray-400 hover:text-brand-500 rounded-lg hover:bg-brand-50/50 transition-colors"
                                                >
                                                    <Pencil size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-400">
                                        <Calendar size={18} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-gray-400 mb-0.5 uppercase tracking-widest font-bold">{t("customers.memberSince")}</p>
                                        <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                                            {format(new Date(customer.createdAt), "MMMM dd, yyyy")}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-gray-50 dark:border-gray-800">
                                <Button
                                    onClick={handleToggleStatus}
                                    variant={customer.isActive ? "outline" : "primary"}
                                    className={`w-full ${customer.isActive ? "border-error text-error hover:bg-error/5" : "bg-success hover:bg-success/90"}`}
                                    startIcon={customer.isActive ? <Ban size={18} /> : <CheckCircle size={18} />}
                                    loading={updateStatusMutation.isPending}
                                >
                                    {customer.isActive ? t("customers.banCustomer") : t("customers.unbanCustomer")}
                                </Button>
                                <p className="text-[10px] text-gray-400 mt-3 text-center px-4">
                                    {customer.isActive
                                        ? t("customers.banHint")
                                        : t("customers.unbanHint")}
                                </p>
                            </div>
                        </div>
                    </ComponentCard>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/80 backdrop-blur-sm dark:bg-gray-900/80 p-5 rounded-2xl border border-gray-100/50 dark:border-gray-800 text-center shadow-lg shadow-gray-200/10">
                            <p className="text-2xl font-black mb-0.5 tracking-tighter text-brand-500">{bookings.length}</p>
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none">{t("customers.totalBookings")}</p>
                        </div>
                        <div className="bg-white/80 backdrop-blur-sm dark:bg-gray-900/80 p-5 rounded-2xl border border-gray-100/50 dark:border-gray-800 text-center shadow-lg shadow-gray-200/10">
                            <p className="text-2xl font-black mb-0.5 tracking-tighter text-success">{bookings.filter(b => b.status === "COMPLETED").length}</p>
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none">{t("customers.completed")}</p>
                        </div>
                    </div>
                </div>

                {/* Booking History */}
                <div className="lg:col-span-2">
                    <ComponentCard title={t("customers.bookingHistory")} className="!rounded-2xl !bg-white/80 backdrop-blur-xl border-gray-100/30 shadow-2xl shadow-gray-200/20">
                        {isLoadingBookings ? (
                            <div className="py-20 flex justify-center">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500"></div>
                            </div>
                        ) : bookings.length === 0 ? (
                            <div className="py-20 text-center border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/30">
                                <div className="p-4 bg-white rounded-2xl inline-block mb-4 shadow-lg shadow-gray-100">
                                    <History size={32} className="text-gray-300" />
                                </div>
                                <h4 className="font-bold text-gray-700 mb-1">{t("customers.noBookingsYet")}</h4>
                                <p className="text-sm text-gray-400">{t("customers.noBookingsDesc")}</p>
                            </div>
                        ) : (
                            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                                {bookings.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((booking) => (
                                    <div
                                        key={booking.id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between p-5 bg-gray-50/50 dark:bg-gray-800/30 rounded-2xl border border-gray-100/50 dark:border-gray-800 group hover:border-brand-500/30 transition-all"
                                    >
                                        <div className="flex items-center gap-4 mb-4 sm:mb-0">
                                            <div className="h-12 w-12 rounded-xl bg-white dark:bg-gray-800 flex items-center justify-center text-brand-500 shadow-sm border border-gray-100 dark:border-gray-700 group-hover:scale-110 transition-transform">
                                                <Calendar size={20} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 dark:text-white capitalize">
                                                    {booking.serviceName || t("customers.salonService")}
                                                </p>
                                                <div className="flex items-center gap-3 text-xs text-gray-500">
                                                    <span className="flex items-center gap-1"><Clock size={12} /> {booking.time}</span>
                                                    <span>•</span>
                                                    <span>{booking.bookingDate ? format(new Date(booking.bookingDate), "MMM dd, yyyy") : t("customers.notAvailable")}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between sm:justify-end gap-6">
                                            <div className="text-right hidden sm:block">
                                                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-black mb-0.5">{t("customers.price")}</p>
                                                <p className="font-bold text-gray-900 dark:text-white">{booking.price || '0.00'}</p>
                                            </div>
                                            <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${booking.status === "COMPLETED" ? 'bg-success/10 text-success' :
                                                booking.status === "CANCELLED" ? 'bg-error/10 text-error' :
                                                    'bg-brand-500/10 text-brand-500'
                                                }`}>
                                                {booking.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </ComponentCard>
                </div>
            </div>

            {/* Edit Modal */}
            <Modal isOpen={editModal.isOpen} onClose={() => setEditModal(prev => ({ ...prev, isOpen: false }))}>
                <div className="p-6 relative text-center sm:text-left h-full flex flex-col justify-between">
                    <div>
                        <h4 className="text-xl font-bold text-gray-900 dark:text-white capitalize tracking-widest">
                            {t("customers.edit", { field: editModal.field || "" })}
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
                                placeholder={t("customers.enterField", { field: editModal.field || "" })}
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-8">
                        <Button
                            variant="outline"
                            onClick={() => setEditModal(prev => ({ ...prev, isOpen: false }))}
                        >
                            {t("customers.cancel")}
                        </Button>
                        <Button
                            onClick={handleSaveEdit}
                            loading={updateCustomerMutation.isPending}
                        >
                            {t("customers.saveChanges")}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
