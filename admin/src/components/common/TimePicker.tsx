"use client";

import React, { useState, useEffect, useRef } from "react";
import { TimeIcon } from "@/icons";

interface TimePickerProps {
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    placeholder?: string;
    label?: string;
    error?: boolean;
}

export default function TimePicker({ value, onChange, disabled, placeholder, label, error }: TimePickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Parse value: "09:00 AM" / "9:00 AM" -> { hh, mm, period } (12h, padded)
    const parseTime = (timeStr: string) => {
        const t = timeStr.trim();
        const match = t.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
        if (match) {
            let h = parseInt(match[1], 10);
            const mm = match[2].padStart(2, "0");
            const period = match[3].toUpperCase() as "AM" | "PM";
            if (h < 1 || h > 12) {
                return { hh: "09", mm: "00", period: "AM" as const };
            }
            return { hh: h.toString().padStart(2, "0"), mm, period };
        }
        return { hh: "09", mm: "00", period: "AM" as const };
    };

    const { hh, mm, period } = parseTime(value || "09:00 AM");

    const updateTime = (newHh: string, newMm: string, newPeriod: string) => {
        onChange(`${newHh}:${newMm} ${newPeriod}`);
    };

    const hours = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
    const minutes = Array.from({ length: 12 }, (_, i) => (i * 5).toString().padStart(2, '0'));

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative w-full min-w-0" ref={containerRef}>
            {label && <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1 ml-1">{label}</label>}

            <div
                onClick={() => !disabled && setIsOpen(!isOpen)}
                className={`group relative flex w-full items-center h-11 px-4 bg-gray-50 dark:bg-gray-900/50 border rounded-xl cursor-pointer transition-all duration-300 ${disabled ? "opacity-30 cursor-not-allowed border-gray-100 dark:border-gray-800" :
                    error ? "border-red-500 ring-4 ring-red-500/10" :
                        isOpen ? "border-brand-500 ring-4 ring-brand-500/10" : "border-gray-100 dark:border-gray-800 hover:border-brand-300"
                    }`}
            >
                <TimeIcon className={`w-4 h-4 mr-3 transition-colors ${error ? "text-red-500" : isOpen ? "text-brand-500" : "text-gray-400 group-hover:text-brand-500"}`} />
                <span className={`text-sm font-bold tracking-tight ${disabled ? "text-gray-300" : "text-gray-700 dark:text-gray-200"}`}>
                    {value || placeholder || "09:00 AM"}
                </span>

                <div className="ml-auto">
                    <svg className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>

            {isOpen && (
                <div className="absolute z-50 mt-2 w-64 left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden animate-in fade-in zoom-in duration-200 origin-top">
                    <div className="flex p-3 gap-3">
                        {/* Hours */}
                        <div className="flex-1 space-y-1 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                            <p className="text-[10px] font-bold text-gray-400 uppercase text-center mb-2">Hour</p>
                            {hours.map((h) => (
                                <button
                                    key={h}
                                    onClick={() => updateTime(h, mm, period)}
                                    className={`w-full py-1.5 text-xs font-bold rounded-lg transition-all ${hh === h ? "bg-brand-500 text-white shadow-lg shadow-brand-500/25" : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                                        }`}
                                >
                                    {h}
                                </button>
                            ))}
                        </div>

                        {/* Minutes */}
                        <div className="flex-1 space-y-1 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                            <p className="text-[10px] font-bold text-gray-400 uppercase text-center mb-2">Min</p>
                            {minutes.map((m) => (
                                <button
                                    key={m}
                                    onClick={() => updateTime(hh, m, period)}
                                    className={`w-full py-1.5 text-xs font-bold rounded-lg transition-all ${mm === m ? "bg-brand-500 text-white shadow-lg shadow-brand-500/25" : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                                        }`}
                                >
                                    {m}
                                </button>
                            ))}
                        </div>

                        {/* AM/PM */}
                        <div className="flex-1 space-y-1">
                            <p className="text-[10px] font-bold text-gray-400 uppercase text-center mb-2">Period</p>
                            {["AM", "PM"].map((p) => (
                                <button
                                    key={p}
                                    onClick={() => updateTime(hh, mm, p)}
                                    className={`w-full py-2 text-xs font-black rounded-lg transition-all ${period === p ? "bg-gray-800 text-white dark:bg-white dark:text-gray-900 shadow-lg shadow-black/10" : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                                        }`}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="p-3 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="bg-brand-500 text-white text-[10px] font-black uppercase px-4 py-1.5 rounded-lg hover:bg-brand-600 transition-all shadow-md shadow-brand-500/20"
                        >
                            Set Time
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
