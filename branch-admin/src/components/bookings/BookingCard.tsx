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
    };
    index: number;
    onOpenOptions: (booking: any) => void;
}

const BookingCard: React.FC<BookingCardProps> = ({ booking, index, onOpenOptions }) => {
    const statusColor =
        booking.status === "Completed" ? "success" :
            booking.status === "Ongoing" ? "primary" :
                booking.status === "Cancelled" ? "error" : "warning";

    const handleOptionsClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onOpenOptions(booking);
    };

    return (
        <Draggable draggableId={booking.id} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`p-4 bg-white dark:bg-gray-800 rounded-xl border shadow-sm transition-all cursor-grab active:cursor-grabbing group ${snapshot.isDragging
                        ? "border-brand-500 shadow-lg shadow-brand-500/20 rotate-2 scale-105"
                        : "border-gray-100 dark:border-gray-700 hover:border-brand-200"
                        }`}
                >
                    {/* Header - Time & Options */}
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-1.5">
                            <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded-md">
                                {booking.startTime}
                            </span>
                            <span className="text-gray-400 text-xs">→</span>
                            <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md">
                                {booking.endTime}
                            </span>
                        </div>
                        <button
                            onClick={handleOptionsClick}
                            className="p-1 text-gray-400 hover:text-brand-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                        >
                            <HorizontaLDots className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Status Badge */}
                    <div className="mb-2">
                        <Badge color={statusColor} size="sm">
                            {booking.status}
                        </Badge>
                    </div>

                    {/* Customer & Service */}
                    <h4 className="text-sm font-bold text-gray-800 dark:text-white mb-1 truncate">
                        {booking.customer}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 truncate">
                        {booking.service}
                    </p>

                    {/* Price */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                        <span className="text-xs text-gray-400">Total</span>
                        <span className="text-sm font-bold text-gray-800 dark:text-white">{booking.price}</span>
                    </div>
                </div>
            )}
        </Draggable>
    );
};

export default BookingCard;
