export const getToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
};

export const formatDate = (date) => {
    const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
    ];
    return `${months[date.getMonth()]} ${date.getDate()}`;
};

export const getParseableDate = (displayDate) => {
    const today = getToday();
    const [monthName, day] = displayDate.split(" ");
    const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
    ];
    const monthIndex = months.indexOf(monthName);

    let year = today.getFullYear();
    if (monthIndex < today.getMonth() && monthIndex >= 0) {
        year += 1;
    }

    const utcDate = new Date(
        Date.UTC(year, monthIndex, parseInt(day), 0, 0, 0, 0),
    );
    return utcDate.toISOString();
};

export const timeToMinutes = (time) => {
    if (!time) return 0;
    const amPmMatch = time.match(/^(\d{1,2}):(\d{1,2})\s(AM|PM)$/i);
    if (amPmMatch) {
        let [_, hoursStr, minutesStr, period] = amPmMatch;
        let hours = parseInt(hoursStr, 10);
        let minutes = parseInt(minutesStr, 10);
        if (period.toUpperCase() === "PM" && hours < 12) hours += 12;
        if (period.toUpperCase() === "AM" && hours === 12) hours = 0;
        return hours * 60 + minutes;
    }
    return 0;
};

export const minutesToTimeString = (totalMin) => {
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    const period = h >= 12 ? "PM" : "AM";
    const displayH = h % 12 || 12;
    const displayM = m.toString().padStart(2, "0");
    return `${displayH}:${displayM} ${period}`;
};

/**
 * Returns a normalized ISO string for the given local date (YYYY-MM-DDT00:00:00.000Z)
 * This avoids the day shift caused by converting local 00:00 to UTC in different timezones.
 */
export const toNormalizedISO = (date) => {
    return new Date(
        Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            0,
            0,
            0,
            0,
        ),
    ).toISOString();
};
