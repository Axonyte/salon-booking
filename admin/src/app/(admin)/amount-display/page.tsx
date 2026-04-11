"use client";

import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { useAmountDisplay } from "@/context/AmountDisplayContext";
import {
    AMOUNT_DISPLAY_OPTIONS,
    formatAmountForMode,
    type AmountDisplayMode,
} from "@/utils/formatUnits";
import { Check, Coins } from "lucide-react";

export default function AmountDisplayPage() {
    const { mode, setMode } = useAmountDisplay();

    return (
        <div className="mx-auto max-w-4xl space-y-8 pb-10">
            <div>
                <PageBreadcrumb pageTitle="Amount display" />
                <p className="-mt-4 text-sm font-medium text-gray-500 dark:text-gray-400">
                    Choose how prices and revenue appear across the admin panel. This applies only to your browser.
                </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900/50 sm:p-8">
                <div className="mb-6 flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
                        <Coins className="h-6 w-6" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Display format</h2>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Unit mode shows abstract units. Currency modes use standard symbols for that country or region.
                        </p>
                    </div>
                </div>

                <ul className="grid gap-3 sm:grid-cols-2">
                    {AMOUNT_DISPLAY_OPTIONS.map((opt) => {
                        const selected = mode === opt.value;
                        return (
                            <li key={opt.value}>
                                <button
                                    type="button"
                                    onClick={() => setMode(opt.value as AmountDisplayMode)}
                                    className={`flex w-full items-start gap-3 rounded-xl border-2 px-4 py-3.5 text-left transition-all ${
                                        selected
                                            ? "border-brand-500 bg-brand-50/80 shadow-sm dark:bg-brand-500/10"
                                            : "border-gray-100 bg-gray-50/50 hover:border-gray-200 dark:border-gray-800 dark:bg-white/[0.03] dark:hover:border-gray-700"
                                    }`}
                                >
                                    <span
                                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                                            selected
                                                ? "border-brand-500 bg-brand-500 text-white"
                                                : "border-gray-300 dark:border-gray-600"
                                        }`}
                                    >
                                        {selected ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block font-bold text-gray-900 dark:text-white">{opt.label}</span>
                                        <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">{opt.region}</span>
                                        <span className="mt-2 block font-mono text-sm font-semibold text-brand-600 dark:text-brand-400">
                                            Preview:{" "}
                                            {formatAmountForMode(opt.value as AmountDisplayMode, 1234.5, {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            })}
                                        </span>
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );
}
