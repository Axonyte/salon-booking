"use client";
import React, { useState, useEffect } from "react";

interface ReassignNoteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (note: string) => void;
    booking: any;
    targetBarber: any;
}

export default function ReassignNoteModal({ isOpen, onClose, onConfirm, booking, targetBarber }: ReassignNoteModalProps) {
    const [note, setNote] = useState("");

    // Reset note when modal opens
    useEffect(() => {
        if (isOpen) {
            setNote("");
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Reassign Booking</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                        Reassigning <span className="font-bold text-gray-800 dark:text-gray-200">{booking?.customer_id?.name || 'Customer'}</span> from <span className="font-bold text-gray-800 dark:text-gray-200">{booking?.barber_id?.name || 'Current Barber'}</span> to <span className="font-bold text-brand-500">{targetBarber?.name || 'Target Barber'}</span>.
                    </p>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5">
                                Reason for Reassignment (Optional)
                            </label>
                            <textarea
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                placeholder="Enter a reason..."
                                className="w-full h-32 px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all resize-none outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex gap-3 mt-8">
                        <button
                            onClick={onClose}
                            className="flex-1 px-6 py-3 border border-gray-100 dark:border-gray-800 rounded-2xl text-sm font-bold text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all font-outfit"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => onConfirm(note)}
                            className="flex-1 px-6 py-3 bg-brand-500 text-white rounded-2xl text-sm font-bold hover:bg-brand-600 shadow-lg shadow-brand-500/25 transition-all font-outfit"
                        >
                            Confirm
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
