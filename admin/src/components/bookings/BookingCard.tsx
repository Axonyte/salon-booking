"use client";
import React from "react";
import { Draggable } from "@hello-pangea/dnd";
import Badge from "@/components/ui/badge/Badge";
import { HorizontaLDots } from "@/icons";

interface BookingCardProps {
    booking: {
        id: string;
        customer: string;
        service: string;
        startTime: string;
        endTime: string;
        status: string;
        price: string;
        customerId?: string;
    };
    index: number;
    onOpenOptions: (booking: any) => void;
}

const BookingCard: React.FC<BookingCardProps> = ({ booking, index, onOpenOptions }) => {
    const statusColor =
        booking.status === "Completed" ? "success" :
            booking.status === "Ongoing" ? "primary" :
                booking.status === "Cancelled" ? "error" : "warning";

    const isRestricted = ["completed", "paid", "cancelled"].includes(booking.status?.toLowerCase());

    const handleOptionsClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onOpenOptions(booking);
    };

    return (
        <Draggable draggableId={booking.id} index={index} isDragDisabled={isRestricted}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`booking-card-enhanced p-4 bg-white dark:bg-gray-800 rounded-xl border shadow-sm group relative overflow-hidden ${snapshot.isDragging
                        ? "border-brand-500 shadow-xl shadow-brand-500/25 rotate-1 scale-[1.02] z-50"
                        : "border-gray-100 dark:border-gray-700 hover:border-brand-300 dark:hover:border-brand-600"
                        } ${isRestricted ? "cursor-default opacity-80" : "cursor-grab active:cursor-grabbing"}`}
                >
                    {/* Subtle gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-brand-50/50 to-transparent dark:from-brand-500/5 dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                    {/* Content */}
                    <div className="relative z-10">
                        {/* Header - Time & Options */}
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-1.5">
                                <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-brand-500 to-brand-400 text-white rounded-md shadow-sm">
                                    {booking.startTime}
                                </span>
                                <span className="text-brand-400 text-xs font-bold">→</span>
                                <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md">
                                    {booking.endTime}
                                </span>
                            </div>
                            <button
                                onClick={handleOptionsClick}
                                className="p-1.5 text-gray-400 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10 rounded-lg transition-all lg:opacity-0 group-hover:opacity-100"
                            >
                                <HorizontaLDots className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Customer & Service */}
                        <h4 className="text-sm font-bold text-gray-800 dark:text-white mb-1 truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                            {booking.customer}
                        </h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 truncate flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-400"></span>
                            {booking.service}
                        </p>

                        {/* Status Badge */}
                        <div className="mb-3">
                            <Badge color={statusColor} size="sm">
                                {booking.status}
                            </Badge>
                        </div>

                        {/* Price Footer */}
                        <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">Total</span>
                            <span className="text-sm font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">{booking.price}</span>
                        </div>
                    </div>
                </div>
            )}
        </Draggable>
    );
};

export default BookingCard;
