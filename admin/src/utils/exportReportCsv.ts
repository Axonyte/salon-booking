import { format, subDays } from "date-fns";
import type { BranchReportData, GlobalReportData } from "@/services/report.service";

function escapeCsvField(value: string | number | undefined | null): string {
    const s = value == null ? "" : String(value);
    if (/[",\r\n]/.test(s)) {
        return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
}

function triggerBlobDownload(body: string, filename: string): void {
    if (typeof window === "undefined") return;
    const blob = new Blob([`\uFEFF${body}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    a.click();
    URL.revokeObjectURL(url);
}

export type GlobalReportCsvBranchGroup = {
    name: string;
    barbers: GlobalReportData["barbers"];
    totals: {
        completed: number;
        cancelled: number;
        repeated: number;
        new: number;
        revenue: number;
    };
};

export function downloadGlobalSalesReportCsv(
    groups: GlobalReportCsvBranchGroup[],
    grandTotals: GlobalReportCsvBranchGroup["totals"],
    days: number
): void {
    const end = new Date();
    const start = subDays(end, days - 1);
    const rangeLabel = `${format(start, "yyyy-MM-dd")}_to_${format(end, "yyyy-MM-dd")}`;
    const rows: string[][] = [
        ["Report period (days)", String(days)],
        ["Range", `${format(start, "MMM d, yyyy")} – ${format(end, "MMM d, yyyy")}`],
        [],
        ["Branch", "Barber Name", "Completed", "Cancelled", "Repeated", "New", "Revenue"],
    ];

    for (const g of groups) {
        if (g.barbers.length === 0) {
            rows.push([g.name, "", "0", "0", "0", "0", String(g.totals.revenue)]);
        } else {
            for (const b of g.barbers) {
                rows.push([
                    g.name,
                    b.name,
                    String(b.completed ?? 0),
                    String(b.cancelled ?? 0),
                    String(b.repeated ?? 0),
                    String(b.new ?? 0),
                    String(b.revenue ?? 0),
                ]);
            }
        }
        rows.push([
            `Total (${g.name})`,
            "",
            String(g.totals.completed),
            String(g.totals.cancelled),
            String(g.totals.repeated),
            String(g.totals.new),
            String(g.totals.revenue),
        ]);
        rows.push([]);
    }

    rows.push([
        "All branches",
        "Grand total",
        String(grandTotals.completed),
        String(grandTotals.cancelled),
        String(grandTotals.repeated),
        String(grandTotals.new),
        String(grandTotals.revenue),
    ]);

    const body = rows.map((r) => r.map(escapeCsvField).join(",")).join("\r\n");
    triggerBlobDownload(body, `global-sales-report-${days}d-${rangeLabel}.csv`);
}

export function downloadBranchReportCsv(data: BranchReportData, days: number): void {
    const end = new Date();
    const start = subDays(end, days - 1);
    const slug =
        data.branch.name
            .replace(/[^a-zA-Z0-9\s-]/g, "")
            .trim()
            .replace(/\s+/g, "-") || "branch";

    const rows: string[][] = [
        ["Branch", data.branch.name],
        ["Report period (days)", String(days)],
        ["Range", `${format(start, "MMM d, yyyy")} – ${format(end, "MMM d, yyyy")}`],
        [],
        ["Metric", "Value"],
        ["Total revenue", String(data.summary.totalRevenue)],
        ["Total bookings", String(data.summary.totalBookings)],
        ["Unique customers", String(data.summary.totalCustomers)],
        ["Active barbers", String(data.summary.totalBarbers)],
        [],
        ["Barber Name", "Bookings", "Revenue"],
    ];

    for (const b of data.barbers) {
        rows.push([b.name, String(b.bookings), String(b.revenue)]);
    }

    rows.push([]);
    rows.push(["Date label", "Revenue", "Bookings"]);
    for (let i = 0; i < data.trends.dates.length; i++) {
        rows.push([
            data.trends.dates[i] ?? "",
            String(data.trends.revenue[i] ?? 0),
            String(data.trends.bookings[i] ?? 0),
        ]);
    }

    rows.push([]);
    rows.push(["Service", "Count", "Revenue"]);
    for (const s of data.services) {
        rows.push([s.name, String(s.count), String(s.revenue)]);
    }

    const body = rows.map((r) => r.map(escapeCsvField).join(",")).join("\r\n");
    triggerBlobDownload(body, `branch-report-${slug}-${days}d.csv`);
}
