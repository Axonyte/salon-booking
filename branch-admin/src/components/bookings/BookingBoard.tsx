"use client";
import React from "react";
import { DragDropContext, Droppable, DropResult } from "@hello-pangea/dnd";
import { useBookings, useReassignBooking } from "@/hooks/api/useBookingQueries";
import { useBarbers } from "@/hooks/api/useBarberQueries";
import BookingCard from "./BookingCard";
import { ChevronLeftIcon } from "@/icons";

interface BookingBoardProps {
    selectedDate: string;
    onDateChange: (date: string) => void;
}

const BookingBoard: React.FC<BookingBoardProps> = ({ selectedDate, onDateChange }) => {
    const { data: bookings, isLoading: bookingsLoading } = useBookings();
    const { data: barbers, isLoading: barbersLoading } = useBarbers();
    const { mutate: reassignBooking } = useReassignBooking();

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

    const handleDragEnd = (result: DropResult) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;
        if (destination.droppableId === source.droppableId && destination.index === source.index) return;

        const targetBarber = barbers?.find((b: any) => b.name === destination.droppableId);
        if (targetBarber) {
            reassignBooking({
                bookingId: draggableId,
                newBarberId: targetBarber.id,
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
            <div className="flex items-center justify-between p-4 bg-white dark:bg-white/5 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
                <button
                    onClick={() => navigateDate(-1)}
                    className="p-2 text-gray-500 hover:text-brand-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-all"
                >
                    <ChevronLeftIcon className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-4">
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => onDateChange(e.target.value)}
                        className="px-4 py-2 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 rounded-xl text-sm font-medium text-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-brand-500/20"
                    />
                    <span className="text-sm text-gray-500">
                        {new Date(selectedDate).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                    </span>
                </div>
                <button
                    onClick={() => navigateDate(1)}
                    className="p-2 text-gray-500 hover:text-brand-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-all rotate-180"
                >
                    <ChevronLeftIcon className="w-5 h-5" />
                </button>
            </div>

            {/* Kanban Board */}
            <DragDropContext onDragEnd={handleDragEnd}>
                <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700">
                    {barbers?.map((barber: any) => (
                        <Droppable key={barber.id} droppableId={barber.name}>
                            {(provided, snapshot) => (
                                <div
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className={`min-w-[300px] max-w-[300px] flex-shrink-0 rounded-2xl border transition-all ${snapshot.isDraggingOver
                                            ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                                            : "border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-white/[0.02]"
                                        }`}
                                >
                                    {/* Column Header */}
                                    <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-sm">
                                                {barber.name.charAt(0)}
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-bold text-gray-800 dark:text-white">{barber.name}</h3>
                                                <p className="text-xs text-gray-400">{bookingsByBarber[barber.name]?.length || 0} bookings</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bookings List */}
                                    <div className="p-3 space-y-3 min-h-[400px]">
                                        {bookingsByBarber[barber.name]?.map((booking: any, index: number) => (
                                            <BookingCard key={booking.id} booking={booking} index={index} />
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
                    ))}
                </div>
            </DragDropContext>
        </div>
    );
};

export default BookingBoard;
