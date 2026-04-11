"use client";

import { useEffect, useId, useRef } from "react";
import flatpickr from "flatpickr";
import "flatpickr/dist/flatpickr.css";
import { Calendar } from "lucide-react";

const inputClassName =
    "w-full px-4 py-2.5 pr-11 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 outline-none dark:bg-white/5 dark:border-gray-800 dark:text-gray-300 focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all";

type FilterDatePickerProps = {
    value: string;
    onChange: (value: string) => void;
    /** yyyy-mm-dd; limits selectable dates */
    minDate?: string;
    /** yyyy-mm-dd */
    maxDate?: string;
    placeholder?: string;
};

export default function FilterDatePicker({
    value,
    onChange,
    minDate,
    maxDate,
    placeholder = "Select date",
}: FilterDatePickerProps) {
    const reactId = useId();
    const inputId = `filter-date-${reactId.replace(/:/g, "")}`;
    const inputRef = useRef<HTMLInputElement>(null);
    const fpRef = useRef<flatpickr.Instance | null>(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    useEffect(() => {
        const el = inputRef.current;
        if (!el) return;

        const fp = flatpickr(el, {
            dateFormat: "Y-m-d",
            static: true,
            monthSelectorType: "static",
            allowInput: false,
            clickOpens: true,
            minDate: minDate || undefined,
            maxDate: maxDate || undefined,
            onChange: (_dates, dateStr) => {
                onChangeRef.current(dateStr);
            },
        });

        const instance = Array.isArray(fp) ? fp[0] : fp;
        fpRef.current = instance;

        return () => {
            instance.destroy();
            fpRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- init once; min/max updated in separate effect
    }, []);

    useEffect(() => {
        const fp = fpRef.current;
        if (!fp) return;
        fp.set("minDate", minDate || undefined);
        fp.set("maxDate", maxDate || undefined);
    }, [minDate, maxDate]);

    useEffect(() => {
        const fp = fpRef.current;
        if (!fp) return;
        if (value) {
            fp.setDate(value, false);
        } else {
            fp.clear();
        }
    }, [value]);

    return (
        <div className="relative">
            <input
                ref={inputRef}
                id={inputId}
                type="text"
                readOnly
                placeholder={placeholder}
                className={inputClassName}
                aria-label={placeholder}
            />
            <span className="absolute text-gray-500 pointer-events-none right-3 top-1/2 -translate-y-1/2 dark:text-gray-400">
                <Calendar className="size-5" strokeWidth={1.75} />
            </span>
        </div>
    );
}
