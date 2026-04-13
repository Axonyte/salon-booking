/** Abstract "unit" or ISO 4217 currency code. */
export const CURRENCY_CODES = [
    "USD",
    "EUR",
    "GBP",
    "SAR",
    "AED",
    "QAR",
    "KWD",
    "OMR",
    "BHD",
    "EGP",
    "INR",
    "PKR",
    "TRY",
    "JPY",
    "CNY",
    "AUD",
    "CAD",
] as const;

export type CurrencyCode = (typeof CURRENCY_CODES)[number];

export type AmountDisplayMode = "unit" | CurrencyCode;

export const AMOUNT_DISPLAY_STORAGE_KEY = "salon-amount-display-mode";

export type AmountDisplayOption = {
    value: AmountDisplayMode;
    label: string;
    region: string;
};

/** Options shown on Amount display page + sidebar metadata. */
export const AMOUNT_DISPLAY_OPTIONS: AmountDisplayOption[] = [
    { value: "unit", label: "Unit", region: "Abstract (no currency symbol)" },
    { value: "USD", label: "US Dollar", region: "United States" },
    { value: "EUR", label: "Euro", region: "European Union" },
    { value: "GBP", label: "British Pound", region: "United Kingdom" },
    { value: "SAR", label: "Saudi Riyal", region: "Saudi Arabia" },
    { value: "AED", label: "UAE Dirham", region: "United Arab Emirates" },
    { value: "QAR", label: "Qatari Riyal", region: "Qatar" },
    { value: "KWD", label: "Kuwaiti Dinar", region: "Kuwait" },
    { value: "OMR", label: "Omani Rial", region: "Oman" },
    { value: "BHD", label: "Bahraini Dinar", region: "Bahrain" },
    { value: "EGP", label: "Egyptian Pound", region: "Egypt" },
    { value: "INR", label: "Indian Rupee", region: "India" },
    { value: "PKR", label: "Pakistani Rupee", region: "Pakistan" },
    { value: "TRY", label: "Turkish Lira", region: "Türkiye" },
    { value: "JPY", label: "Japanese Yen", region: "Japan" },
    { value: "CNY", label: "Chinese Yuan", region: "China" },
    { value: "AUD", label: "Australian Dollar", region: "Australia" },
    { value: "CAD", label: "Canadian Dollar", region: "Canada" },
];

function isCurrencyCode(v: string): v is CurrencyCode {
    return (CURRENCY_CODES as readonly string[]).includes(v);
}

export function parseAmountDisplayMode(raw: string | null | undefined): AmountDisplayMode {
    if (!raw || raw === "unit") return "unit";
    if (raw === "dollar") return "USD";
    if (isCurrencyCode(raw)) return raw;
    return "unit";
}

export function readStoredAmountDisplayMode(): AmountDisplayMode {
    if (typeof window === "undefined") return "unit";
    try {
        const v = localStorage.getItem(AMOUNT_DISPLAY_STORAGE_KEY);
        return parseAmountDisplayMode(v);
    } catch {
        return "unit";
    }
}

/** Digits only — no currency symbol and no unit suffix. */
export function formatPlainNumber(
    value: any,
    options?: { minFractionDigits?: number; maxFractionDigits?: number }
): string {
    const rawVal = typeof value === "string" ? value.replace(/[^0-9.-]/g, "") : value;
    const n = Number(rawVal);
    if (Number.isNaN(n) || value === null || value === undefined) return "—";

    const min = options?.minFractionDigits ?? 0;
    const max = options?.maxFractionDigits ?? 2;
    return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: min,
        maximumFractionDigits: max,
    }).format(n);
}

/** Abstract unit mode — digits only, no "unit(s)" suffix and no currency symbol. */
export function formatWithUnit(
    value: any,
    options?: { minFractionDigits?: number; maxFractionDigits?: number }
): string {
    return formatPlainNumber(value, options);
}

export function formatAsCurrency(
    currency: CurrencyCode,
    value: any,
    options?: { minFractionDigits?: number; maxFractionDigits?: number }
): string {
    const rawVal = typeof value === 'string' ? value.replace(/[^0-9.-]/g, '') : value;
    const n = Number(rawVal);
    if (Number.isNaN(n) || value === null || value === undefined) return "—";

    const min = options?.minFractionDigits ?? 0;
    const max = options?.maxFractionDigits ?? 2;
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        minimumFractionDigits: min,
        maximumFractionDigits: max,
    }).format(n);
}

/** Pure formatter for use outside React or inside context. */
export function formatAmountForMode(
    mode: AmountDisplayMode,
    value: any,
    options?: { minFractionDigits?: number; maxFractionDigits?: number }
): string {
    if (mode === "unit") return formatPlainNumber(value, options);
    return formatAsCurrency(mode, value, options);
}

export function getOptionMeta(mode: AmountDisplayMode): AmountDisplayOption | undefined {
    return AMOUNT_DISPLAY_OPTIONS.find((o) => o.value === mode);
}
