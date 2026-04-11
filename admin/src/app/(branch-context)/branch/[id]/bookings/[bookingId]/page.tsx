"use client";

import React, { useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import PageBreadcrumb, { branchHomeSegment } from "@/components/common/PageBreadCrumb";
import { useBranch } from "@/hooks/useBranches";
import ComponentCard from "@/components/common/ComponentCard";
import { useBooking, useUpdateBookingStatus, useRescheduleBooking } from "@/hooks/api/useBookingQueries";
import { useBarbers } from "@/hooks/api/useBarberQueries";
import Badge from "@/components/ui/badge/Badge";
import { TimeIcon, UserCircleIcon, CalenderIcon, ListIcon, ArrowRightIcon } from "@/icons";
import RescheduleModal from "@/components/bookings/RescheduleModal";
import { useAmountDisplay } from "@/context/AmountDisplayContext";

export default function BookingDetails() {
    const params = useParams();
    const branchId = params?.id as string;
    const bookingId = params?.bookingId as string;
    const searchParams = useSearchParams();
    const actionParam = searchParams.get("action");

    const { data: booking, isLoading: bookingLoading } = useBooking(bookingId);
    const { data: branch } = useBranch(branchId);
    const branchName = branch?.name ?? "Branch";
    const { data: barbers } = useBarbers(branchId);
    const { mutate: updateStatus } = useUpdateBookingStatus();
    const { mutate: reschedule } = useRescheduleBooking();

    const [isEditBookingModalOpen, setIsEditBookingModalOpen] = useState(
        actionParam === "edit" || actionParam === "reschedule"
    );
    const { formatAmount } = useAmountDisplay();

    if (bookingLoading) {
        return <div className="p-20 text-center animate-pulse text-gray-400">Loading booking details...</div>;
    }

    if (!booking) {
        return <div className="p-20 text-center text-red-500 font-bold">Booking not found.</div>;
    }

    const handleEditBooking = (data: any) => {
        reschedule({ id: bookingId, data }, {
            onSuccess: () => setIsEditBookingModalOpen(false)
        });
    };

    const statusColor = (status: string) => {
        if (!status) return "light";
        switch (status.toLowerCase()) {
            case "completed": return "success";
            case "confirmed": return "primary";
            case "cancelled": return "error";
            case "start": return "warning";
            case "paid": return "success";
            default: return "light";
        }
    };

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10 px-4 sm:px-6">
            <PageBreadcrumb
                pageTitle="Booking Details"
                subtitle="Services, time, status, and customer information."
                items={[
                    branchHomeSegment(branchId, branchName),
                    { label: "Bookings", href: `/branch/${branchId}/bookings` },
                ]}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Main Details */}
                <div className="lg:col-span-2 space-y-6">
                    <ComponentCard title="Service Information">
                        <div className="space-y-6">
                            {booking.services?.map((service: any, idx: number) => (
                                <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-brand-500/10 text-brand-500 rounded-xl">
                                            <ListIcon className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-800 dark:text-white">{service.name}</p>
                                            <p className="text-xs text-gray-500">{service.duration_minutes} mins</p>
                                        </div>
                                    </div>
                                    <p className="text-lg font-bold text-brand-500">{formatAmount(Number(service.price))}</p>
                                </div>
                            ))}

                            <div className="pt-6 border-t border-gray-100 dark:border-gray-800 flex justify-between items-end">
                                <div>
                                    <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Total Amount</p>
                                    <h2 className="text-3xl font-black text-gray-900 dark:text-white">
                                        {formatAmount(booking.services?.reduce((acc: number, s: any) => acc + Number(s.price), 0) ?? 0)}
                                    </h2>
                                </div>
                                <Badge color={statusColor(booking.booking_status)} size="md">
                                    {booking.booking_status?.toUpperCase() || 'UNKNOWN'}
                                </Badge>
                            </div>
                        </div>
                    </ComponentCard>
                </div>

                {/* Right Column - Sidebar & Actions */}
                <div className="space-y-6">
                    <ComponentCard title="Appointment Info">
                        <div className="space-y-5">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-brand-50 dark:bg-brand-500/10 text-brand-500 rounded-xl">
                                    <CalenderIcon className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 uppercase font-extrabold tracking-widest">Date</p>
                                    <p className="text-sm font-bold text-gray-800 dark:text-white">{booking.booking_date ? new Date(booking.booking_date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-brand-50 dark:bg-brand-500/10 text-brand-500 rounded-xl">
                                    <TimeIcon className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 uppercase font-extrabold tracking-widest">Time Slot</p>
                                    <p className="text-sm font-bold text-gray-800 dark:text-white">
                                        {booking.startTime || booking.start_time} - {booking.endTime || booking.end_time}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-brand-50 dark:bg-brand-500/10 text-brand-500 rounded-xl">
                                    <UserCircleIcon className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 uppercase font-extrabold tracking-widest">Assignee</p>
                                    <p className="text-sm font-bold text-gray-800 dark:text-white">{booking.barber_id?.name || 'Unassigned'}</p>
                                </div>
                            </div>
                        </div>
                    </ComponentCard>

                    <ComponentCard title="Customer Profile">
                        <div className="flex flex-col items-center py-4">
                            <div className="w-20 h-20 bg-brand-50 dark:bg-brand-500/10 rounded-2xl flex items-center justify-center text-brand-500 mb-4">
                                <UserCircleIcon className="w-12 h-12" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-800 dark:text-white">{booking.customer_id?.name}</h3>
                            <p className="text-sm text-gray-500 mb-6">{booking.customer_id?.email}</p>

                            <div className="w-full space-y-3 pt-6 border-t border-gray-100 dark:border-gray-800">
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-gray-400 font-bold uppercase tracking-wider">Phone</span>
                                    <span className="font-bold text-gray-700 dark:text-gray-300">{booking.customer_id?.phone || 'N/A'}</span>
                                </div>
                                {(() => {
                                    const cid = booking.customerId?._id || booking.customerId?.id || (typeof booking.customerId === 'string' ? booking.customerId : null) ||
                                        booking.customer_id?._id || booking.customer_id?.id || (typeof booking.customer_id === 'string' ? booking.customer_id : null);
                                    return cid ? (
                                        <Link
                                            href={`/customers/${cid}`}
                                            className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 bg-gray-50 dark:bg-gray-800 hover:bg-brand-50 dark:hover:bg-brand-500/10 text-xs font-bold text-gray-600 dark:text-gray-400 hover:text-brand-500 dark:hover:text-brand-500 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-brand-100 dark:hover:border-brand-500/20 transition-all"
                                        >
                                            View Full Profile
                                            <ArrowRightIcon className="w-3 h-3" />
                                        </Link>
                                    ) : null;
                                })()}
                            </div>
                        </div>
                    </ComponentCard>

                    <div className="grid grid-cols-1 gap-3">
                        <button
                            onClick={() => setIsEditBookingModalOpen(true)}
                            className="w-full py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-bold text-gray-800 dark:text-white hover:bg-gray-50 transition-all shadow-sm flex items-center justify-center gap-3"
                        >
                            <CalenderIcon className="w-4 h-4" />
                            Edit Booking
                        </button>

                        <div className="h-px bg-gray-100 dark:bg-gray-800 my-2"></div>

                        {booking.booking_status !== 'completed' && booking.booking_status !== 'cancelled' && (
                            <>
                                <button
                                    onClick={() => updateStatus({ id: bookingId, status: 'completed' })}
                                    className="w-full py-4 bg-green-500 text-white rounded-2xl text-sm font-bold hover:bg-green-600 shadow-lg shadow-green-500/20 transition-all"
                                >
                                    Mark as Completed
                                </button>
                                <button
                                    onClick={() => updateStatus({ id: bookingId, status: 'cancelled' })}
                                    className="w-full py-4 bg-red-50 text-red-500 rounded-2xl text-sm font-bold hover:bg-red-100 transition-all"
                                >
                                    Cancel Booking
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <RescheduleModal
                isOpen={isEditBookingModalOpen}
                onClose={() => setIsEditBookingModalOpen(false)}
                onConfirm={handleEditBooking}
                booking={booking}
                barbers={barbers || []}
            />
        </div>
    );
}
