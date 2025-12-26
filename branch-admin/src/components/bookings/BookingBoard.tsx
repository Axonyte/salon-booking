"use client";
import React from "react";
import { DragDropContext, Droppable, DropResult, DragStart } from "@hello-pangea/dnd";
import { useBookings, useReassignBooking, useUpdateBookingStatus } from "@/hooks/api/useBookingQueries";
import { useBarbers } from "@/hooks/api/useBarberQueries";
import BookingCard from "./BookingCard";
import BookingOptionsModal from "./BookingOptionsModal";
import { ChevronLeftIcon } from "@/icons";
import toast from "react-hot-toast";

interface BookingBoardProps {
    selectedDate: string;
    onDateChange: (date: string) => void;
}

// Helper to convert time string to minutes for comparison
const timeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
};

// Check if two time ranges overlap
const hasTimeConflict = (start1: string, end1: string, start2: string, end2: string): boolean => {
    const s1 = timeToMinutes(start1);
    const e1 = timeToMinutes(end1);
    const s2 = timeToMinutes(start2);
    const e2 = timeToMinutes(end2);
    return s1 < e2 && e1 > s2;
};

const BookingBoard: React.FC<BookingBoardProps> = ({ selectedDate, onDateChange }) => {
    const { data: bookings, isLoading: bookingsLoading } = useBookings();
    const { data: barbers, isLoading: barbersLoading } = useBarbers();
    const { mutate: reassignBooking } = useReassignBooking();

    const [draggingBooking, setDraggingBooking] = React.useState<any>(null);
    const [conflictingBarbers, setConflictingBarbers] = React.useState<string[]>([]);
    const [selectedBooking, setSelectedBooking] = React.useState<any>(null);
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const { mutate: updateStatus } = useUpdateBookingStatus();

    const handleOpenOptions = (booking: any) => {
        setSelectedBooking(booking);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedBooking(null);
    };

    const handleAction = (action: string, booking: any) => {
        switch (action) {
            case "complete":
                updateStatus({ id: booking.id, status: "Completed" });
                break;
            case "cancel":
                updateStatus({ id: booking.id, status: "Cancelled" });
                break;
            case "view":
                toast.success(`Viewing details for ${booking.customer}`);
                break;
            case "reschedule":
                toast.success(`Reschedule feature coming soon!`);
                break;
        }
        handleCloseModal();
    };

    const isLoading = bookingsLoading || barbersLoading;

    // Filter bookings for the selected date
    const filteredBookings = React.useMemo(() => {
        if (!bookings) return [];
        return bookings.filter((b: any) => b.date === selectedDate);
    }, [bookings, selectedDate]);

    // Group bookings by barber
    const bookingsByBarber = React.useMemo(() => {
        const grouped: Record<string, any[]> = {};
        barbers?.forEach((barber: any) => {
            grouped[barber.name] = filteredBookings.filter((b: any) => b.barber === barber.name);
        });
        return grouped;
    }, [barbers, filteredBookings]);

    // Calculate which barbers have conflicts with the dragging booking
    const calculateConflicts = React.useCallback((booking: any) => {
        if (!booking || !barbers) return [];

        const conflicts: string[] = [];
        barbers.forEach((barber: any) => {
            // Skip the current barber (booking's original barber)
            if (barber.name === booking.barber) return;

            const barberBookings = bookingsByBarber[barber.name] || [];
            const hasConflict = barberBookings.some((b: any) =>
                hasTimeConflict(booking.startTime, booking.endTime, b.startTime, b.endTime)
            );

            if (hasConflict) {
                conflicts.push(barber.name);
            }
        });

        return conflicts;
    }, [barbers, bookingsByBarber]);

    const handleDragStart = (start: DragStart) => {
        const booking = filteredBookings.find((b: any) => b.id === start.draggableId);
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

        const targetBarber = barbers?.find((b: any) => b.name === destination.droppableId);
        if (targetBarber) {
            reassignBooking({
                bookingId: draggableId,
                newBarberId: targetBarber._id,
                newBarberName: targetBarber.name,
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
                <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => onDateChange(e.target.value)}
                    className="px-3 py-1.5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-lg text-sm font-medium text-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-brand-500/20"
                />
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
                        <div className="w-3 h-3 bg-red-500 rounded"></div>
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
                                const isConflicting = conflictingBarbers.includes(barber.name);
                                const isOriginalBarber = draggingBooking?.barber === barber.name;
                                const bookingCount = bookingsByBarber[barber.name]?.length || 0;

                                return (
                                    <Droppable key={barber._id} droppableId={barber.name} isDropDisabled={isConflicting}>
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
                                                                    {isConflicting ? "⚠️ Time Conflict" : barber.role}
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
                                                    {bookingsByBarber[barber.name]?.map((booking: any, index: number) => (
                                                        <BookingCard key={booking.id} booking={booking} index={index} onOpenOptions={handleOpenOptions} />
                                                    ))}
                                                    {provided.placeholder}
                                                    {bookingsByBarber[barber.name]?.length === 0 && (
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
                isOpen={isModalOpen}
                booking={selectedBooking}
                onClose={handleCloseModal}
                onAction={handleAction}
            />
        </div>
    );
};

export default BookingBoard;
