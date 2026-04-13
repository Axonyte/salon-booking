// Centralized Mock Data for Branch Admin Panel

export const INVOICES_DATA = [
    { id: "#INV-1001", branchName: "Main Branch", customer: "Ahmed Mansour", date: "2025-05-20", amount: "30.00", method: "Cash", status: "Paid" },
    { id: "#INV-1002", branchName: "Main Branch", customer: "John Doe", date: "2025-05-20", amount: "25.00", method: "Card", status: "Paid" },
    { id: "#INV-1003", branchName: "Downtown Branch", customer: "Sami Al-Ali", date: "2025-05-19", amount: "55.00", method: "Card", status: "Unpaid" },
];

export const NOTIFICATIONS_DATA = [
    { id: 1, type: "booking", title: "New Booking", message: "Ahmed Mansour booked for tomorrow.", time: "2 mins ago" },
    { id: 2, type: "system", title: "Update", message: "Branch Admin update live.", time: "1 hour ago" },
];

// Utility to simulate API delay
export const apiDelay = (ms: number = 800) => new Promise(resolve => setTimeout(resolve, ms));
