"use client";
import React from "react";
import { CloseLineIcon, CalenderIcon, CheckLineIcon } from "@/icons";

interface BookingOptionsModalProps {
    isOpen: boolean;
    booking: any;
    onClose: () => void;
    onAction: (action: string, booking: any) => void;
}

const BookingOptionsModal: React.FC<BookingOptionsModalProps> = ({ isOpen, booking, onClose, onAction }) => {
    if (!isOpen || !booking) return null;

    const isRestricted = ["completed", "paid", "cancelled"].includes(booking.status?.toLowerCase());

    const actions = [
        { id: "view", label: "View Details", icon: "👁️", color: "text-gray-600", disabled: false },
        { id: "reschedule", label: "Reschedule", icon: "📅", color: "text-blue-600", disabled: isRestricted },
        { id: "complete", label: "Mark Complete", icon: "✅", color: "text-green-600", disabled: isRestricted },
        { id: "cancel", label: "Cancel Booking", icon: "❌", color: "text-red-600", disabled: isRestricted },
        { id: "customer", label: "Customer Profile", icon: "👤", color: "text-purple-600", disabled: false },
    ].filter(action => !action.disabled);

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 z-[999998] transition-opacity"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                    {/* Header */}
                    <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 dark:text-white">Booking Options</h3>
                            <p className="text-sm text-gray-500">{booking.id}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all"
                        >
                            <CloseLineIcon className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Booking Summary */}
                    <div className="p-5 bg-gray-50 dark:bg-gray-900/50">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-lg">
                                {booking.customer?.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <h4 className="font-bold text-gray-800 dark:text-white">{booking.customer}</h4>
                                <p className="text-sm text-gray-500">{booking.service}</p>
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                                <CalenderIcon className="w-4 h-4" />
                                <span>{booking.startTime} - {booking.endTime}</span>
                            </div>
                            <div className="flex items-center gap-2 text-green-600 font-bold">
                                <span>{booking.price}</span>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="p-3">
                        {actions.map((action) => (
                            <button
                                key={action.id}
                                onClick={() => onAction(action.id, booking)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-all ${action.color}`}
                            >
                                <span className="text-xl">{action.icon}</span>
                                <span className="font-medium">{action.label}</span>
                            </button>
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="p-4 border-t border-gray-100 dark:border-gray-700">
                        <button
                            onClick={onClose}
                            className="w-full py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default BookingOptionsModal;
