"use client";
import React from "react";
import BookingBoard from "@/components/bookings/BookingBoard";

export default function BookingBoardPage() {
    const [selectedDate, setSelectedDate] = React.useState(() => new Date().toISOString().split("T")[0]);

    return (
        <div className="space-y-6 overflow-x-hidden">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Booking Board</h2>
                <p className="text-sm text-gray-500 mt-1">Manage and reassign daily appointments across barbers</p>
            </div>

            {/* Board */}
            <BookingBoard selectedDate={selectedDate} onDateChange={setSelectedDate} />
        </div>
    );
}
