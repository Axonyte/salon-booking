function escapeCsvField(value: string | number | undefined | null): string {
    const s = value == null ? "" : String(value);
    if (/[",\r\n]/.test(s)) {
        return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
}

function bookingDateLabel(booking: Record<string, unknown>): string {
    const raw = booking.bookingDate ?? booking.booking_date ?? booking.date;
    if (raw == null || raw === "") return "";
    const d = new Date(raw as string);
    return Number.isNaN(d.getTime()) ? String(raw) : d.toLocaleDateString();
}

function bookingTimeRange(booking: Record<string, unknown>): string {
    const start = (booking.startTime ?? booking.start_time ?? "") as string;
    const end = (booking.endTime ?? booking.end_time ?? "") as string;
    if (start && end) return `${start} - ${end}`;
    return start || end || "";
}

function customerName(booking: Record<string, unknown>): string {
    const c = booking.customer as Record<string, unknown> | undefined;
    return (
        (c?.name as string) ||
        (c?.full_name as string) ||
        (booking.customerName as string) ||
        "Guest"
    );
}

function barberName(booking: Record<string, unknown>): string {
    const b = booking.barber as Record<string, unknown> | undefined;
    const bid = booking.barber_id as Record<string, unknown> | undefined;
    return (
        (b?.name as string) ||
        (bid?.name as string) ||
        (booking.barber as string) ||
        ""
    );
}

function serviceName(booking: Record<string, unknown>): string {
    const services = booking.services as Array<{ name?: string }> | undefined;
    return services?.[0]?.name || (booking.service as string) || "Service";
}

function amountLabel(booking: Record<string, unknown>): string {
    const price = booking.price;
    const svcPrice = (booking.services as Array<{ price?: number }> | undefined)?.[0]?.price;
    const n = price ?? svcPrice ?? 0;
    return String(n);
}

function statusLabel(booking: Record<string, unknown>): string {
    return String(booking.status ?? booking.booking_status ?? "");
}

function branchName(booking: Record<string, unknown>): string {
    const br = booking.branch as { name?: string } | undefined;
    return br?.name || "Main Branch";
}

export type ExportBookingsCsvOptions = {
    includeBranch?: boolean;
    filename?: string;
};

/** Builds RFC 4180–style CSV (UTF-8). */
export function exportBookingsToCsv(
    bookings: Record<string, unknown>[],
    options?: ExportBookingsCsvOptions
): string {
    const includeBranch = options?.includeBranch === true;
    const headers = includeBranch
        ? [
              "Branch",
              "Booking ID",
              "Customer",
              "Service",
              "Barber",
              "Date",
              "Time",
              "Amount",
              "Status",
          ]
        : [
              "Booking ID",
              "Customer",
              "Service",
              "Barber",
              "Date",
              "Time",
              "Amount",
              "Status",
          ];

    const lines: string[] = [headers.map(escapeCsvField).join(",")];

    for (const booking of bookings) {
        const row = includeBranch
            ? [
                  branchName(booking),
                  String(booking.id ?? ""),
                  customerName(booking),
                  serviceName(booking),
                  barberName(booking),
                  bookingDateLabel(booking),
                  bookingTimeRange(booking),
                  amountLabel(booking),
                  statusLabel(booking),
              ]
            : [
                  String(booking.id ?? ""),
                  customerName(booking),
                  serviceName(booking),
                  barberName(booking),
                  bookingDateLabel(booking),
                  bookingTimeRange(booking),
                  amountLabel(booking),
                  statusLabel(booking),
              ];
        lines.push(row.map(escapeCsvField).join(","));
    }

    return lines.join("\r\n");
}

/** Triggers a browser download of the CSV file (Excel-friendly BOM). */
export function downloadBookingsCsv(
    bookings: Record<string, unknown>[],
    options?: ExportBookingsCsvOptions
): void {
    if (typeof window === "undefined") return;

    const body = exportBookingsToCsv(bookings, options);
    const filename =
        options?.filename ??
        `bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    const blob = new Blob([`\uFEFF${body}`], {
        type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    a.click();
    URL.revokeObjectURL(url);
}
