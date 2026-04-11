/** Matches salon-app barber onboarding: per-day active flag + shared start/end strings. */

export const BARBER_WEEK_DAYS = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
] as const;

export type BarberWeekDay = (typeof BARBER_WEEK_DAYS)[number];

function isLegacyFlatHours(wh: Record<string, unknown>): boolean {
    return "start" in wh && "end" in wh && !("Monday" in wh);
}

export function parseBarberWorkingHoursForForm(wh: unknown): {
    selectedDays: string[];
    startTime: string;
    endTime: string;
} {
    const defaultStart = "09:00 AM";
    const defaultEnd = "05:00 PM";
    const allDays = [...BARBER_WEEK_DAYS];
    const weekdayDefault = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

    if (!wh || typeof wh !== "object") {
        return { selectedDays: allDays, startTime: defaultStart, endTime: defaultEnd };
    }

    const o = wh as Record<string, unknown>;
    if (isLegacyFlatHours(o)) {
        return {
            selectedDays: allDays,
            startTime: String(o.start ?? defaultStart),
            endTime: String(o.end ?? defaultEnd),
        };
    }

    const selectedDays = BARBER_WEEK_DAYS.filter((d) => {
        const day = o[d];
        return day && typeof day === "object" && (day as { active?: boolean }).active === true;
    }).map(String);

    const firstActive = selectedDays[0] ?? BARBER_WEEK_DAYS[0];
    const dayObj = o[firstActive];
    let startTime = defaultStart;
    let endTime = defaultEnd;
    if (dayObj && typeof dayObj === "object") {
        const dd = dayObj as { start?: string; end?: string };
        startTime = dd.start ?? defaultStart;
        endTime = dd.end ?? defaultEnd;
    }

    const finalSelected = selectedDays.length > 0 ? selectedDays : weekdayDefault;
    return { selectedDays: finalSelected, startTime, endTime };
}

export function buildBarberWorkingHoursPayload(
    selectedDays: string[],
    startTime: string,
    endTime: string,
): Record<string, { active: boolean; start: string; end: string }> {
    const start = startTime.trim() || "09:00 AM";
    const end = endTime.trim() || "05:00 PM";
    const out: Record<string, { active: boolean; start: string; end: string }> = {};
    for (const day of BARBER_WEEK_DAYS) {
        out[day] = {
            active: selectedDays.includes(day),
            start,
            end,
        };
    }
    return out;
}

export function formatBarberWorkingHoursSummary(wh: unknown): string {
    const fallback = "09:00 AM – 05:00 PM";
    if (!wh || typeof wh !== "object") return fallback;
    const o = wh as Record<string, unknown>;
    if (isLegacyFlatHours(o)) {
        return `${String(o.start ?? "09:00 AM")} – ${String(o.end ?? "05:00 PM")}`;
    }
    const activeDays = BARBER_WEEK_DAYS.filter((d) => {
        const day = o[d];
        return day && typeof day === "object" && (day as { active?: boolean }).active === true;
    });
    const first = activeDays[0];
    if (!first) return "No days selected";
    const fd = o[first] as { start?: string; end?: string };
    const timeRange = `${fd?.start ?? "09:00 AM"} – ${fd?.end ?? "05:00 PM"}`;
    if (activeDays.length === 7) return `Every day · ${timeRange}`;
    const dayLabel = activeDays.map((d) => d.slice(0, 3)).join(", ");
    return `${dayLabel} · ${timeRange}`;
}
