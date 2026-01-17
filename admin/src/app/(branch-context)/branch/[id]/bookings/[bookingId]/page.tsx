"use client";

import React, { useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import { useBooking, useBookings, useUpdateBookingStatus, useReassignBooking, useRescheduleBooking } from "@/hooks/api/useBookingQueries";
import { useBarbers } from "@/hooks/api/useBarberQueries";
import Badge from "@/components/ui/badge/Badge";
import { TimeIcon, UserCircleIcon, CalenderIcon, ListIcon, HorizontaLDots, ArrowRightIcon, AlertIcon } from "@/icons";
import ReassignNoteModal from "@/components/bookings/ReassignNoteModal";
import RescheduleModal from "@/components/bookings/RescheduleModal";
import { hasTimeConflict } from "@/utils/time";
import toast from "react-hot-toast";

export default function BookingDetails() {
    const params = useParams();
    const branchId = params?.id as string;
    const bookingId = params?.bookingId as string;
    const searchParams = useSearchParams();
    const actionParam = searchParams.get("action");

    const { data: booking, isLoading: bookingLoading } = useBooking(bookingId);
    const { data: barbers } = useBarbers(branchId);
    const { data: bookings } = useBookings(branchId);
    const { mutate: updateStatus } = useUpdateBookingStatus();
    const { mutate: reassign } = useReassignBooking();
    const { mutate: reschedule } = useRescheduleBooking();

    const [isReassignModalOpen, setIsReassignModalOpen] = useState(false);
    const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(actionParam === "reschedule");
    const [selectedBarber, setSelectedBarber] = useState<any>(null);

    if (bookingLoading) {
        return <div className="p-20 text-center animate-pulse text-gray-400">Loading booking details...</div>;
    }

    if (!booking) {
        return <div className="p-20 text-center text-red-500 font-bold">Booking not found.</div>;
    }

    const handleReschedule = (data: any) => {
        reschedule({ id: bookingId, data }, {
            onSuccess: () => setIsRescheduleModalOpen(false)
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
            <PageBreadcrumb pageTitle="Booking Details" />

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
                                    <p className="text-lg font-bold text-brand-500">AED {service.price}</p>
                                </div>
                            ))}

                            <div className="pt-6 border-t border-gray-100 dark:border-gray-800 flex justify-between items-end">
                                <div>
                                    <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Total Amount</p>
                                    <h2 className="text-3xl font-black text-gray-900 dark:text-white">
                                        <span className="text-lg font-medium text-gray-400 mr-1">AED</span> {booking.services?.reduce((acc: number, s: any) => acc + s.price, 0)}
                                    </h2>
                                </div>
                                <Badge color={statusColor(booking.booking_status)} size="md">
                                    {booking.booking_status?.toUpperCase() || 'UNKNOWN'}
                                </Badge>
                            </div>
                        </div>
                    </ComponentCard>

                    {/* History Sections */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <ComponentCard title="Reassignment History">
                            {booking.reassign_history?.length > 0 ? (
                                <div className="space-y-4">
                                    {booking.reassign_history.map((h: any, i: number) => (
                                        <div key={i} className="text-xs p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                                            <p className="font-bold text-gray-400 mb-2">{h.timestamp ? new Date(h.timestamp).toLocaleString() : 'N/A'}</p>
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-gray-400">From</span>
                                                <span className="font-bold">{h.old_barber_id?.name || 'Barber'}</span>
                                                <ArrowRightIcon className="w-3 h-3 text-brand-500" />
                                                <span className="font-bold text-brand-500">{h.new_barber_id?.name || 'Barber'}</span>
                                            </div>
                                            {h.note && <p className="italic text-gray-500 bg-white dark:bg-gray-900 p-2 rounded-lg border border-gray-50 dark:border-gray-800 mt-2">" {h.note} "</p>}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-center text-gray-400 py-6 italic">No reassignments yet.</p>
                            )}
                        </ComponentCard>

                        <ComponentCard title="Reschedule History">
                            {booking.reschedule_history?.length > 0 ? (
                                <div className="space-y-4">
                                    {booking.reschedule_history.map((h: any, i: number) => (
                                        <div key={i} className="text-xs p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                                            <p className="font-bold text-gray-400 mb-2">{h.timestamp ? new Date(h.timestamp).toLocaleString() : 'N/A'}</p>
                                            <div className="grid grid-cols-2 gap-2 text-[10px]">
                                                <div className="p-2 bg-red-50 dark:bg-red-500/5 rounded-lg">
                                                    <p className="text-gray-400 mb-1">OLD</p>
                                                    <p className="font-bold">{h.old_date ? new Date(h.old_date).toLocaleDateString() : 'N/A'}</p>
                                                    <p className="font-bold">{h.old_start_time} - {h.old_end_time}</p>
                                                </div>
                                                <div className="p-2 bg-green-50 dark:bg-green-500/5 rounded-lg border border-green-100 dark:border-green-500/20">
                                                    <p className="text-green-500 mb-1 uppercase font-bold">NEW</p>
                                                    <p className="font-black text-gray-800 dark:text-white">{h.new_date ? new Date(h.new_date).toLocaleDateString() : 'N/A'}</p>
                                                    <p className="font-black text-gray-800 dark:text-white">{h.new_start_time} - {h.new_end_time}</p>
                                                </div>
                                            </div>
                                            {h.note && <p className="italic text-gray-500 bg-white dark:bg-gray-900 p-2 rounded-lg border border-gray-50 dark:border-gray-800 mt-2">" {h.note} "</p>}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-center text-gray-400 py-6 italic">No reschedules yet.</p>
                            )}
                        </ComponentCard>
                    </div>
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
                            onClick={() => setIsRescheduleModalOpen(true)}
                            className="w-full py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-bold text-gray-800 dark:text-white hover:bg-gray-50 transition-all shadow-sm flex items-center justify-center gap-3"
                        >
                            <CalenderIcon className="w-4 h-4" />
                            Reschedule Booking
                        </button>
                        <button
                            onClick={() => setIsReassignModalOpen(true)}
                            className="w-full py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-bold text-gray-800 dark:text-white hover:bg-gray-50 transition-all shadow-sm flex items-center justify-center gap-3"
                        >
                            <UserCircleIcon className="w-4 h-4" />
                            Reassign Barber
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

            {/* Reassign Modal */}
            <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-all ${isReassignModalOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl p-6">
                    <h3 className="text-xl font-bold mb-4">Reassign Barber</h3>
                    <div className="space-y-3 mb-6">
                        {barbers?.map((b: any) => {
                            const bId = b.id || b._id;
                            const isCurrentBarber = bId === (booking.barber_id?.id || booking.barber_id);

                            // Check for conflicts for this barber
                            const barberBookings = bookings?.filter((bk: any) => {
                                const bkBarberId = bk.barberId?.id || bk.barberId || bk.barber_id?.id || bk.barber_id;

                                const bkRawDate = bk.bookingDate || bk.booking_date;
                                const bookingRawDate = booking.booking_date;

                                if (!bkRawDate || !bookingRawDate) return false;

                                try {
                                    const bkDate = new Date(bkRawDate).toISOString().split("T")[0];
                                    const bookingDate = new Date(bookingRawDate).toISOString().split("T")[0];
                                    const bkStatus = (bk.status || bk.booking_status || '').toLowerCase();

                                    return bkBarberId === bId && bkDate === bookingDate && bk.id !== bookingId && bkStatus !== 'cancelled';
                                } catch (e) {
                                    return false;
                                }
                            }) || [];

                            const conflict = barberBookings.find((bk: any) => {
                                const bStart = booking.startTime || booking.start_time;
                                const bEnd = booking.endTime || booking.end_time;
                                const bkStart = bk.startTime || bk.start_time;
                                const bkEnd = bk.endTime || bk.end_time;
                                return hasTimeConflict(bStart, bEnd, bkStart, bkEnd);
                            });

                            return (
                                <button
                                    key={bId}
                                    disabled={!!conflict || isCurrentBarber}
                                    onClick={() => {
                                        reassign({ id: bookingId, newBarberId: bId });
                                        setIsReassignModalOpen(false);
                                    }}
                                    className={`w-full p-4 flex items-center gap-4 rounded-2xl transition-all border text-left ${conflict
                                        ? "bg-red-50 dark:bg-red-500/5 border-red-200 dark:border-red-500/20 opacity-60 cursor-not-allowed"
                                        : isCurrentBarber
                                            ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-50 cursor-default"
                                            : "bg-gray-50 dark:bg-gray-800 hover:bg-brand-50 border-gray-100 dark:border-gray-700"
                                        }`}
                                >
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold uppercase ${conflict ? "bg-red-400" : "bg-brand-500"}`}>
                                        {b.name[0]}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-bold">{b.name}</p>
                                            {conflict && <AlertIcon className="w-4 h-4 text-red-500" />}
                                        </div>
                                        <p className="text-xs text-gray-400">
                                            {conflict ? `Conflict: ${conflict.startTime || conflict.start_time}` : b.specialization}
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                    <button onClick={() => setIsReassignModalOpen(false)} className="w-full py-3 text-gray-500 font-bold">Cancel</button>
                </div>
            </div>

            {/* Reschedule Modal */}
            <RescheduleModal
                isOpen={isRescheduleModalOpen}
                onClose={() => setIsRescheduleModalOpen(false)}
                onConfirm={handleReschedule}
                booking={booking}
                barbers={barbers || []}
            />

            {/* Reassign with Note Modal (Optional - reused from board) */}
            <ReassignNoteModal
                isOpen={isReassignModalOpen}
                onClose={() => {
                    setIsReassignModalOpen(false);
                }}
                onConfirm={(note) => {
                    reassign({ id: bookingId, newBarberId: selectedBarber?.id || booking.barber_id?.id || booking.barber_id, note });
                    setIsReassignModalOpen(false);
                }}
                booking={booking}
                targetBarber={null}
            />
        </div>
    );
}
