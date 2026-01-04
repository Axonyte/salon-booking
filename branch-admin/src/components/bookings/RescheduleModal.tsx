"use client";
import React, { useState, useMemo, useEffect } from "react";
import { useBookings } from "@/hooks/api/useBookingQueries";
import Badge from "@/components/ui/badge/Badge";
import { CalenderIcon, TimeIcon, ArrowRightIcon, AlertIcon } from "@/icons";
import TimePicker from "@/components/common/TimePicker";

interface RescheduleModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: any) => void;
    booking: any;
    barbers: any[];
}

// Helper to convert time string to minutes for comparison
const timeToMinutes = (time: string): number => {
    if (!time) return 0;
    const match = time.match(/^(\d{2}):(\d{2})\s(AM|PM)$/);
    if (!match) return 0;

    let [_, hoursStr, minutesStr, period] = match;
    let hours = parseInt(hoursStr, 10);
    let minutes = parseInt(minutesStr, 10);

    if (period === "PM" && hours < 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
    return hours * 60 + minutes;
};

// Helper to convert minutes back to "HH:MM AM/PM"
const minutesToTime = (totalMinutes: number): string => {
    let hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const period = hours >= 12 ? "PM" : "AM";

    hours = hours % 12;
    if (hours === 0) hours = 12;

    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")} ${period}`;
};

// Check if two time ranges overlap
const hasTimeConflict = (start1: string, end1: string, start2: string, end2: string): boolean => {
    const s1 = timeToMinutes(start1);
    const e1 = timeToMinutes(end1);
    const s2 = timeToMinutes(start2);
    const e2 = timeToMinutes(end2);
    return s1 < e2 && e1 > s2;
};

export default function RescheduleModal({ isOpen, onClose, onConfirm, booking, barbers }: RescheduleModalProps) {
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedBarberId, setSelectedBarberId] = useState("");
    const [startTime, setStartTime] = useState("");
    const [note, setNote] = useState("");

    const branchId = booking?.branchId?._id || booking?.branchId || booking?.branch_id?._id || booking?.branch_id;
    const { data: bookings } = useBookings();

    useEffect(() => {
        if (booking && isOpen) {
            const bookingDate = booking.bookingDate || booking.booking_date;
            setSelectedDate(new Date(bookingDate).toISOString().split("T")[0]);
            setSelectedBarberId(booking.barberId?._id || booking.barberId || booking.barber_id?._id || booking.barber_id);
            setStartTime(booking.startTime || booking.start_time);
            setNote("");
        }
    }, [booking, isOpen]);

    const filteredBookings = useMemo(() => {
        if (!bookings || !selectedDate) return [];
        return bookings.filter((b: any) => {
            const bDate = new Date(b.bookingDate || b.booking_date).toISOString().split("T")[0];
            const bBarberId = b.barberId?._id || b.barberId || b.barber_id?._id || b.barber_id;
            const bookingId = booking?.id || booking?._id;
            return bDate === selectedDate && bBarberId === selectedBarberId && (b.id || b._id) !== bookingId;
        });
    }, [bookings, selectedDate, selectedBarberId, booking]);

    const endTime = useMemo(() => {
        if (!startTime || !booking) return "";
        const startMin = timeToMinutes(startTime);
        const duration = booking.totalDuration || booking.total_duration || 30;
        return minutesToTime(startMin + duration);
    }, [startTime, booking]);

    const conflict = useMemo(() => {
        if (!startTime || !endTime) return null;
        return filteredBookings.find((b: any) => {
            const bStart = b.startTime || b.start_time;
            const bEnd = b.endTime || b.end_time;
            return hasTimeConflict(startTime, endTime, bStart, bEnd);
        });
    }, [startTime, endTime, filteredBookings]);

    if (!isOpen) return null;

    const handleConfirm = () => {
        if (!startTime || conflict) return;

        onConfirm({
            bookingDate: selectedDate,
            startTime: startTime,
            endTime: endTime,
            barberId: selectedBarberId,
            note: note
        });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <div className="w-full max-w-xl bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
                <div className="p-8 space-y-8">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-1">Reschedule Appointment</h3>
                            <p className="text-sm text-gray-500 italic">Changing booking for <span className="font-bold text-gray-800 dark:text-gray-200">{booking?.customerId?.name || booking?.customer_id?.name}</span></p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-all">
                            <span className="text-2xl text-gray-400">×</span>
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                        {/* Left: Configuration */}
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3 ml-1">New Date</label>
                                <div className="relative group">
                                    <CalenderIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-500 group-focus-within:scale-110 transition-transform" />
                                    <input
                                        type="date"
                                        value={selectedDate}
                                        onChange={(e) => setSelectedDate(e.target.value)}
                                        className="w-full h-12 pl-12 pr-4 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3 ml-1">Assigned Barber</label>
                                <select
                                    value={selectedBarberId}
                                    onChange={(e) => setSelectedBarberId(e.target.value)}
                                    className="w-full h-12 px-5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all outline-none appearance-none cursor-pointer"
                                >
                                    {barbers?.map(b => {
                                        const barberId = b.id || b._id;
                                        return (
                                            <option key={barberId} value={barberId}>{b.name}</option>
                                        );
                                    })}
                                </select>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3 ml-1">Reason (Optional)</label>
                                <textarea
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder="Add a note for this change..."
                                    className="w-full h-24 p-5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-2xl text-sm focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all resize-none outline-none"
                                />
                            </div>
                        </div>

                        {/* Right: Time Selection & Validation */}
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3 ml-1">New Start Time</label>
                                <TimePicker
                                    value={startTime}
                                    onChange={setStartTime}
                                    error={!!conflict}
                                />
                            </div>

                            {/* Summary Card */}
                            <div className={`p-6 rounded-3xl border-2 transition-all ${conflict ? 'bg-red-50 dark:bg-red-500/5 border-red-500/50' : 'bg-brand-50/50 dark:bg-brand-500/5 border-brand-500/30'}`}>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <p className="text-[10px] font-black text-gray-400 uppercase">Reschedule Summary</p>
                                        <Badge color={conflict ? "error" : "success"} size="sm">
                                            {conflict ? "Conflict" : "Available"}
                                        </Badge>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="text-center flex-1">
                                            <p className="text-xl font-black text-gray-800 dark:text-white">{startTime || "--:--"}</p>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase">Starts</p>
                                        </div>
                                        <ArrowRightIcon className="w-4 h-4 text-gray-300" />
                                        <div className="text-center flex-1">
                                            <p className="text-xl font-black text-gray-800 dark:text-white">{endTime || "--:--"}</p>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase">Ends</p>
                                        </div>
                                    </div>

                                    {conflict && (
                                        <div className="flex items-start gap-2 p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                                            <AlertIcon className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                                            <p className="text-[10px] text-red-600 dark:text-red-400 font-bold leading-relaxed">
                                                This barber already has a booking with <span className="underline">{conflict.customerId?.name || conflict.customer_id?.name || 'someone'}</span> at this time.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={handleConfirm}
                                disabled={!startTime || !!conflict}
                                className="w-full h-14 bg-brand-500 text-white rounded-2xl text-sm font-black hover:bg-brand-600 shadow-xl shadow-brand-500/25 transition-all disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed transform active:scale-95"
                            >
                                Confirm Reschedule
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
