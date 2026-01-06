export const apiDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface Invoice {
    id: string;
    customer: string;
    date: string;
    amount: string;
    method: string;
    status: "Paid" | "Pending" | "Overdue";
}

export const INVOICES_DATA: Invoice[] = [
    {
        id: "INV-001",
        customer: "Ahmed Khan",
        date: "2026-01-05",
        amount: "PKR 2,500",
        method: "Cash",
        status: "Paid"
    },
    {
        id: "INV-002",
        customer: "Muhammad Ali",
        date: "2026-01-04",
        amount: "PKR 3,200",
        method: "Card",
        status: "Paid"
    },
    {
        id: "INV-003",
        customer: "Bilal Ahmed",
        date: "2026-01-04",
        amount: "PKR 1,800",
        method: "JazzCash",
        status: "Pending"
    },
    {
        id: "INV-004",
        customer: "Usman Malik",
        date: "2026-01-03",
        amount: "PKR 4,500",
        method: "EasyPaisa",
        status: "Paid"
    },
    {
        id: "INV-005",
        customer: "Hassan Raza",
        date: "2026-01-02",
        amount: "PKR 2,000",
        method: "Cash",
        status: "Paid"
    },
    {
        id: "INV-006",
        customer: "Faisal Shahzad",
        date: "2026-01-01",
        amount: "PKR 5,800",
        method: "Card",
        status: "Paid"
    },
    {
        id: "INV-007",
        customer: "Imran Haider",
        date: "2025-12-30",
        amount: "PKR 1,200",
        method: "Cash",
        status: "Overdue"
    },
    {
        id: "INV-008",
        customer: "Zain Ul Abideen",
        date: "2025-12-28",
        amount: "PKR 3,600",
        method: "JazzCash",
        status: "Paid"
    },
    {
        id: "INV-009",
        customer: "Tariq Mehmood",
        date: "2025-12-27",
        amount: "PKR 2,900",
        method: "EasyPaisa",
        status: "Pending"
    },
    {
        id: "INV-010",
        customer: "Kamran Akmal",
        date: "2025-12-25",
        amount: "PKR 4,100",
        method: "Card",
        status: "Paid"
    }
];

export interface Notification {
    id: number;
    type: "booking";
    title: string;
    message: string;
    time: string;
    read: boolean;
}

export const NOTIFICATIONS_DATA: Notification[] = [
    {
        id: 1,
        type: "booking",
        title: "New Booking Received",
        message: "Ahmed Khan has booked a Haircut + Beard Trim for today at 3:00 PM with Ali Barber.",
        time: "5 minutes ago",
        read: false
    },
    {
        id: 2,
        type: "booking",
        title: "Booking Confirmed",
        message: "Muhammad Ali's appointment for Shave has been confirmed for tomorrow at 11:00 AM.",
        time: "30 minutes ago",
        read: false
    },
    {
        id: 3,
        type: "booking",
        title: "Booking Cancelled",
        message: "Usman Malik has cancelled his appointment scheduled for Jan 7 at 2:00 PM.",
        time: "1 hour ago",
        read: false
    },
    {
        id: 4,
        type: "booking",
        title: "Recurring Booking",
        message: "Hassan Raza's weekly haircut appointment has been automatically scheduled for next Monday.",
        time: "3 hours ago",
        read: true
    },
    {
        id: 5,
        type: "booking",
        title: "New Booking Received",
        message: "Bilal Ahmed has booked a Premium Shave for tomorrow at 10:00 AM.",
        time: "Yesterday",
        read: true
    },
    {
        id: 6,
        type: "booking",
        title: "Booking Rescheduled",
        message: "Faisal Shahzad has rescheduled his appointment from Jan 8 to Jan 10 at 4:00 PM.",
        time: "Yesterday",
        read: true
    }
];
