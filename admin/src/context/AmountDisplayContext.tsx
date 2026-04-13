"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
    AMOUNT_DISPLAY_STORAGE_KEY,
    AmountDisplayMode,
    formatAmountForMode,
    readStoredAmountDisplayMode,
} from "@/utils/formatUnits";

type AmountDisplayContextValue = {
    mode: AmountDisplayMode;
    setMode: (mode: AmountDisplayMode) => void;
    formatAmount: (value: any, options?: { minFractionDigits?: number; maxFractionDigits?: number }) => string;
    /** ISO code for charts / table suffix when a currency is selected; empty in unit mode. */
    revenueLabel: string;
    /** True when a currency is selected (not abstract units). */
    isCurrency: boolean;
};

const AmountDisplayContext = createContext<AmountDisplayContextValue | null>(null);

export function AmountDisplayProvider({ children }: { children: React.ReactNode }) {
    const [mode, setModeState] = useState<AmountDisplayMode>(() => readStoredAmountDisplayMode());

    const setMode = useCallback((next: AmountDisplayMode) => {
        setModeState(next);
        try {
            localStorage.setItem(AMOUNT_DISPLAY_STORAGE_KEY, next);
        } catch {
            /* ignore */
        }
    }, []);

    const formatAmount = useCallback(
        (value: any, options?: { minFractionDigits?: number; maxFractionDigits?: number }) =>
            formatAmountForMode(mode, value, options),
        [mode]
    );

    const isCurrency = mode !== "unit";
    const revenueLabel = isCurrency ? mode : "";

    const value = useMemo(
        () => ({ mode, setMode, formatAmount, revenueLabel, isCurrency }),
        [mode, setMode, formatAmount, revenueLabel, isCurrency]
    );

    return <AmountDisplayContext.Provider value={value}>{children}</AmountDisplayContext.Provider>;
}

export function useAmountDisplay(): AmountDisplayContextValue {
    const ctx = useContext(AmountDisplayContext);
    if (!ctx) {
        throw new Error("useAmountDisplay must be used within AmountDisplayProvider");
    }
    return ctx;
}
