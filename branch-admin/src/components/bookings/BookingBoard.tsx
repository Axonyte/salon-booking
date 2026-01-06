"use client";
import React from "react";
import { DragDropContext, Droppable, DropResult, DragStart } from "@hello-pangea/dnd";
import { useBookings, useReassignBooking, useUpdateBookingStatus } from "@/hooks/api/useBookingQueries";
import { useBarbers } from "@/hooks/api/useBarberQueries";
import { useUserProfile } from "@/hooks/api/useUserQueries";
import BookingCard from "./BookingCard";
import BookingOptionsModal from "./BookingOptionsModal";
import ReassignNoteModal from "./ReassignNoteModal";
import { ChevronLeftIcon } from "@/icons";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

interface BookingBoardProps {
    selectedDate: string;
    onDateChange: (date: string) => void;
}

import { hasTimeConflict, getStrId } from "@/utils/time";

const BookingBoard: React.FC<BookingBoardProps> = ({ selectedDate, onDateChange }) => {
    const router = useRouter();
    const { data: user } = useUserProfile();
    const { data: bookings, isLoading: bookingsLoading } = useBookings();
    const { data: barbers, isLoading: barbersLoading } = useBarbers();
    const { mutate: reassignBooking } = useReassignBooking();

    const [draggingBooking, setDraggingBooking] = React.useState<any>(null);
    const [conflictingBarbers, setConflictingBarbers] = React.useState<string[]>([]);
    const [selectedBooking, setSelectedBooking] = React.useState<any>(null);
    const [isOptionsModalOpen, setIsOptionsModalOpen] = React.useState(false);
    const [isReassignModalOpen, setIsReassignModalOpen] = React.useState(false);
    const [reassignTarget, setReassignTarget] = React.useState<{ booking: any, targetBarber: any } | null>(null);
    const dateInputRef = React.useRef<HTMLInputElement>(null);

    const { mutate: updateStatus } = useUpdateBookingStatus();

    const handleOpenOptions = (booking: any) => {
        setSelectedBooking(booking);
        setIsOptionsModalOpen(true);
    };

    const handleCloseOptionsModal = () => {
        setIsOptionsModalOpen(false);
        setSelectedBooking(null);
    };

    const handleAction = (action: string, booking: any) => {
        switch (action) {
            case "complete":
                updateStatus({ id: booking.id, status: "completed" });
                break;
            case "cancel":
                updateStatus({ id: booking.id, status: "cancelled" });
                break;
            case "view":
                router.push(`/bookings/${booking.id}`);
                break;
            case "reschedule":
                router.push(`/bookings/${booking.id}?action=reschedule`);
                break;
        }
        handleCloseOptionsModal();
    };

    const isLoading = bookingsLoading || barbersLoading;

    // Filter bookings for the selected date - handle both Date object and ISO string
    const filteredBookings = React.useMemo(() => {
        if (!bookings) return [];
        return bookings.filter((b: any) => {
            const dateStr = b.bookingDate || b.booking_date;
            if (!dateStr) return false;
            const bDate = new Date(dateStr).toISOString().split("T")[0];
            return bDate === selectedDate;
        });
    }, [bookings, selectedDate]);

    // Group bookings by barber ID
    const bookingsByBarberId = React.useMemo(() => {
        const grouped: Record<string, any[]> = {};
        barbers?.forEach((barber: any) => {
            const barberId = getStrId(barber);
            grouped[barberId] = filteredBookings.filter((b: any) => {
                const bBarberId = getStrId(b.barberId || b.barber_id);
                return bBarberId === barberId;
            });
        });
        return grouped;
    }, [barbers, filteredBookings]);

    // Calculate which barbers have conflicts with the dragging booking
    const calculateConflicts = React.useCallback((booking: any) => {
        if (!booking || !barbers) return [];

        const conflicts: string[] = [];
        barbers.forEach((barber: any) => {
            // Skip the current barber
            const barberId = getStrId(barber);
            const currentBarberId = getStrId(booking.barberId || booking.barber_id);
            if (barberId === currentBarberId) return;

            const barberBookings = bookingsByBarberId[barberId] || [];
            const hasConflict = barberBookings.some((b: any) => {
                const bStart = b.startTime || b.start_time;
                const bEnd = b.endTime || b.end_time;
                const draggingStart = booking.startTime || booking.start_time;
                const draggingEnd = booking.endTime || booking.end_time;
                return hasTimeConflict(draggingStart, draggingEnd, bStart, bEnd);
            });

            if (hasConflict) {
                conflicts.push(getStrId(barber));
            }
        });

        return conflicts;
    }, [barbers, bookingsByBarberId]);

    const handleDragStart = (start: DragStart) => {
        const booking = filteredBookings.find((b: any) => getStrId(b) === start.draggableId);
        if (booking) {
            setDraggingBooking(booking);
            setConflictingBarbers(calculateConflicts(booking));
        }
    };

    const handleDragEnd = (result: DropResult) => {
        setDraggingBooking(null);
        setConflictingBarbers([]);

        const { destination, source, draggableId } = result;

        if (!destination) return;
        if (destination.droppableId === source.droppableId && destination.index === source.index) return;

        // Check if this is a conflicting drop
        if (conflictingBarbers.includes(destination.droppableId)) {
            toast.error("Time conflict! This barber has another booking at this time.");
            return;
        }

        const targetBarber = barbers?.find((b: any) => getStrId(b) === destination.droppableId);
        const booking = filteredBookings.find((b: any) => getStrId(b) === draggableId);

        if (targetBarber && booking) {
            setReassignTarget({ booking, targetBarber });
            setIsReassignModalOpen(true);
        }
    };

    const handleConfirmReassign = (note: string) => {
        if (reassignTarget) {
            reassignBooking({
                id: getStrId(reassignTarget.booking),
                newBarberId: getStrId(reassignTarget.targetBarber),
                note
            }, {
                onSuccess: () => {
                    setIsReassignModalOpen(false);
                    setReassignTarget(null);
                },
                onError: () => {
                    // Handle error if needed
                }
            });
        }
    };

    const navigateDate = (days: number) => {
        const current = new Date(selectedDate);
        current.setDate(current.getDate() + days);
        onDateChange(current.toISOString().split("T")[0]);
    };

    if (isLoading) {
        return (
            <div className="flex gap-6 overflow-x-auto pb-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="min-w-[300px] h-[500px] bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Date Navigation */}
            <div className="inline-flex items-center gap-2 p-2 bg-white dark:bg-white/5 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm">
                <button
                    onClick={() => navigateDate(-1)}
                    className="p-1.5 text-gray-500 hover:text-brand-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-all"
                >
                    <ChevronLeftIcon className="w-4 h-4" />
                </button>
                <div className="relative">
                    <input
                        ref={dateInputRef}
                        type="date"
                        value={selectedDate}
                        onChange={(e) => onDateChange(e.target.value)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer pointer-events-none"
                    />
                    <div
                        onClick={() => dateInputRef.current?.showPicker?.()}
                        className="px-4 py-1.5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-lg text-sm font-bold text-gray-800 dark:text-white cursor-pointer hover:bg-gray-100 dark:hover:bg-white/10 transition-all select-none"
                    >
                        {new Date(selectedDate).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                        })}
                    </div>
                </div>
                <button
                    onClick={() => navigateDate(1)}
                    className="p-1.5 text-gray-500 hover:text-brand-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-all rotate-180"
                >
                    <ChevronLeftIcon className="w-4 h-4" />
                </button>
            </div>

            {/* Conflict Legend */}
            {draggingBooking && (
                <div className="flex items-center gap-4 p-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-xl text-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-red-400 rounded"></div>
                        <span className="text-amber-800 dark:text-amber-200">Time Conflict - Cannot drop here</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-brand-500 rounded"></div>
                        <span className="text-amber-800 dark:text-amber-200">Available</span>
                    </div>
                </div>
            )}

            {/* Kanban Board - Scrollable Container */}
            <div className="w-full">
                <DragDropContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                    <div className="overflow-x-auto pb-4 booking-board-scroll">
                        <div className="flex gap-5 w-max py-2">
                            {barbers?.map((barber: any) => {
                                const barberId = barber.id || barber._id;
                                const isConflicting = conflictingBarbers.includes(barberId);
                                const currentBarberId = draggingBooking?.barberId?.id || draggingBooking?.barberId || draggingBooking?.barber_id?._id || draggingBooking?.barber_id;
                                const isOriginalBarber = currentBarberId === barberId;
                                const barberBookings = bookingsByBarberId[barberId] || [];
                                const bookingCount = barberBookings.length;

                                return (
                                    <Droppable key={barberId} droppableId={barberId} isDropDisabled={isConflicting}>
                                        {(provided, snapshot) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.droppableProps}
                                                className={`min-w-[320px] max-w-[320px] flex-shrink-0 rounded-2xl border-2 transition-all shadow-sm hover:shadow-md ${isConflicting
                                                    ? "border-red-400 bg-gradient-to-b from-red-50 to-white dark:from-red-500/10 dark:to-gray-900"
                                                    : snapshot.isDraggingOver && !isOriginalBarber
                                                        ? "border-brand-500 bg-gradient-to-b from-brand-50 to-white dark:from-brand-500/10 dark:to-gray-900 shadow-brand-500/20"
                                                        : "border-gray-200 dark:border-gray-700 bg-gradient-to-b from-white to-gray-50/50 dark:from-gray-800/50 dark:to-gray-900/50"
                                                    }`}
                                            >
                                                {/* Column Header */}
                                                <div className={`barber-column-header p-4 border-b transition-all ${isConflicting
                                                    ? "border-red-200 dark:border-red-500/30"
                                                    : "border-gray-100 dark:border-gray-700"
                                                    }`}>
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg ${isConflicting
                                                                ? "bg-gradient-to-br from-red-400 to-red-600"
                                                                : "bg-gradient-to-br from-brand-400 to-brand-600"
                                                                }`}>
                                                                {barber.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                                                            </div>
                                                            <div>
                                                                <h3 className="text-sm font-bold text-gray-800 dark:text-white">{barber.name}</h3>
                                                                <p className={`text-xs ${isConflicting ? "text-red-500 font-medium" : "text-gray-400"}`}>
                                                                    {isConflicting ? "⚠️ Time Conflict" : barber.specialization}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className={`px-2.5 py-1 rounded-full text-xs font-bold ${bookingCount === 0
                                                            ? "bg-gray-100 text-gray-400 dark:bg-gray-700"
                                                            : "bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400"
                                                            }`}>
                                                            {bookingCount}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Bookings List */}
                                                <div className="p-3 space-y-3 min-h-[420px]">
                                                    {barberBookings.map((booking: any, index: number) => (
                                                        <BookingCard
                                                            key={booking.id || booking._id}
                                                            booking={{
                                                                id: booking.id || booking._id,
                                                                customer: booking.customerId?.name || booking.customer_id?.name || 'Customer',
                                                                service: booking.services?.[0]?.name || 'Service',
                                                                startTime: booking.startTime || booking.start_time,
                                                                endTime: booking.endTime || booking.end_time,
                                                                status: booking.status || booking.booking_status,
                                                                price: `AED ${booking.services?.[0]?.price || 0}`
                                                            }}
                                                            index={index}
                                                            onOpenOptions={() => handleOpenOptions({
                                                                id: booking.id || booking._id,
                                                                customer: booking.customerId?.name || booking.customer_id?.name || 'Customer',
                                                                service: booking.services?.[0]?.name || 'Service',
                                                                startTime: booking.startTime || booking.start_time,
                                                                endTime: booking.endTime || booking.end_time,
                                                                status: booking.status || booking.booking_status,
                                                                price: `AED ${booking.services?.[0]?.price || 0}`
                                                            })}
                                                        />
                                                    ))}
                                                    {provided.placeholder}
                                                    {bookingCount === 0 && (
                                                        <div className="h-full flex items-center justify-center text-center p-6">
                                                            <p className="text-xs text-gray-400">No bookings for this day</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </Droppable>
                                );
                            })}
                        </div>
                    </div>
                </DragDropContext>
            </div>

            {/* Booking Options Modal */}
            <BookingOptionsModal
                isOpen={isOptionsModalOpen}
                booking={selectedBooking}
                onClose={handleCloseOptionsModal}
                onAction={handleAction}
            />

            {/* Reassign Note Modal */}
            <ReassignNoteModal
                isOpen={isReassignModalOpen}
                onClose={() => {
                    setIsReassignModalOpen(false);
                    setReassignTarget(null);
                }}
                onConfirm={handleConfirmReassign}
                booking={reassignTarget?.booking}
                targetBarber={reassignTarget?.targetBarber}
            />
        </div>
    );
};

export default BookingBoard;
