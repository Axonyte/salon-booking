/**
 * Standardizes time operations for the application.
 * All functions expect and return time in "HH:MM AM/PM" format or "HH:MM" (24h).
 */

/**
 * Converts "HH:MM AM/PM" or "HH:MM" (24h) to total minutes from midnight.
 */
export const timeToMinutes = (time: string): number => {
    if (!time) return 0;

    // Handle "HH:MM AM/PM" format
    const amPmMatch = time.match(/^(\d{1,2}):(\d{1,2})\s(AM|PM)$/i);
    if (amPmMatch) {
        let [_, hoursStr, minutesStr, period] = amPmMatch;
        let hours = parseInt(hoursStr, 10);
        let minutes = parseInt(minutesStr, 10);

        if (period.toUpperCase() === "PM" && hours < 12) hours += 12;
        if (period.toUpperCase() === "AM" && hours === 12) hours = 0;
        return hours * 60 + minutes;
    }

    // Handle "HH:MM" (24h) format
    const militaryMatch = time.match(/^(\d{1,2}):(\d{1,2})$/);
    if (militaryMatch) {
        const [_, hoursStr, minutesStr] = militaryMatch;
        return parseInt(hoursStr, 10) * 60 + parseInt(minutesStr, 10);
    }

    // Fallback for simple splitting if above fail
    const parts = time.split(':');
    if (parts.length >= 2) {
        const h = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10);
        if (!isNaN(h) && !isNaN(m)) {
            return h * 60 + m;
        }
    }

    return 0;
};

/**
 * Converts total minutes back to "HH:MM AM/PM"
 */
export const minutesToTime = (totalMinutes: number): string => {
    let hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const period = hours >= 12 ? "PM" : "AM";

    hours = hours % 12;
    if (hours === 0) hours = 12;

    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")} ${period}`;
};

/**
 * Check if two time ranges overlap.
 * Ranges are inclusive-exclusive or inclusive-inclusive depending on implementation,
 * but generally (start1 < end2 && end1 > start2) handles it.
 */
export const hasTimeConflict = (start1: string, end1: string, start2: string, end2: string): boolean => {
    const s1 = timeToMinutes(start1);
    const e1 = timeToMinutes(end1);
    const s2 = timeToMinutes(start2);
    const e2 = timeToMinutes(end2);

    // Safety check for invalid times
    if (e1 <= s1 || e2 <= s2) return false;

    return s1 < e2 && e1 > s2;
};
/**
 * Utility to extract string ID from an object or string
 */
export const getStrId = (item: any): string => {
    if (!item) return "";
    if (typeof item === "string") return item;
    return item.id || item._id || "";
};
