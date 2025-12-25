// Centralized Mock Data for Branch Admin Panel

export const DASHBOARD_METRICS = [
    { title: "Today's Bookings", value: "24", icon: "CalenderIcon", change: "+12%", color: "brand" },
    { title: "Active Barbers", value: "6/8", icon: "GroupIcon", change: "2 on break", color: "blue" },
    { title: "Today's Revenue", value: "$1,240", icon: "DollarLineIcon", change: "+8%", color: "success" },
    { title: "Avg. Wait Time", value: "15m", icon: "TimeIcon", change: "-5m vs yesterday", color: "warning" },
];

export const UPCOMING_BOOKINGS = [
    { id: "#BK-8492", customer: "Ahmed Mansour", service: "Haircut", barber: "Fadi", date: "2025-05-20", time: "10:30", amount: "$30", status: "Confirmed" },
    { id: "#BK-8491", customer: "John Doe", service: "Wash & Style", barber: "Omar", date: "2025-05-20", time: "11:15", amount: "$25", status: "Ongoing" },
    { id: "#BK-8490", customer: "Sami Al-Ali", service: "Full Grooming", barber: "Fadi", date: "2025-05-21", time: "12:00", amount: "$50", status: "Confirmed" },
];

export const BARBERS_DATA = [
    { id: 1, name: "Fadi Al-Amin", role: "Senior Stylist", rating: 4.9, bookings: 1240, status: "Active", image: "/images/user/user-01.jpg" },
    { id: 2, name: "Omar Said", role: "Barber", rating: 4.8, bookings: 850, status: "Busy", image: "/images/user/user-02.jpg" },
    { id: 3, name: "Said Ibrahim", role: "Trainee Barber", rating: 4.5, bookings: 120, status: "Active", image: "/images/user/user-03.jpg" },
];

export const SERVICES_DATA = [
    { id: 1, name: "Classic Haircut", category: "Hair", duration: "30 min", price: "$25.00", status: "Active" },
    { id: 2, name: "Beard Trim", category: "Beard", duration: "15 min", price: "$15.00", status: "Active" },
    { id: 3, name: "Full Grooming", category: "Combo", duration: "60 min", price: "$50.00", status: "Active" },
    { id: 4, name: "Kids Haircut", category: "Hair", duration: "20 min", price: "$15.00", status: "Disabled" },
];

export const BRANCH_INFO = {
    name: "Axonyte Downtown Branch",
    address: "Dubai Mall, Fashion Avenue, UAE",
    phone: "+971 4 123 4567",
    email: "downtown@axonyte.com",
    status: "Open",
    rating: 4.9,
    mapsUrl: "https://maps.google.com/?q=Dubai+Mall",
    isOpen: true,
};

export const WORKING_HOURS = [
    { day: "Monday", open: "09:00 AM", close: "10:00 PM", closed: false },
    { day: "Tuesday", open: "09:00 AM", close: "10:00 PM", closed: false },
    { day: "Wednesday", open: "09:00 AM", close: "10:00 PM", closed: false },
    { day: "Thursday", open: "09:00 AM", close: "11:00 PM", closed: false },
    { day: "Friday", open: "01:00 PM", close: "11:00 PM", closed: false },
    { day: "Saturday", open: "09:00 AM", close: "11:00 PM", closed: false },
    { day: "Sunday", open: "09:00 AM", close: "09:00 PM", closed: false },
];

export const INVOICES_DATA = [
    { id: "#INV-1001", customer: "Ahmed Mansour", date: "2025-05-20", amount: "$30.00", method: "Cash", status: "Paid" },
    { id: "#INV-1002", customer: "John Doe", date: "2025-05-20", amount: "$25.00", method: "Card", status: "Paid" },
    { id: "#INV-1003", customer: "Sami Al-Ali", date: "2025-05-19", amount: "$55.00", method: "Card", status: "Unpaid" },
];

export const NOTIFICATIONS_DATA = [
    { id: 1, type: "booking", title: "New Booking", message: "Ahmed Mansour booked for tomorrow.", time: "2 mins ago" },
    { id: 2, type: "system", title: "Update", message: "Branch Admin update live.", time: "1 hour ago" },
];

export const HISTORY_DATA = [
    { id: 1, user: "Musharof C.", action: "Updated hours", time: "10 mins ago" },
    { id: 2, user: "Musharof C.", action: "Added service", time: "2 hours ago" },
];

// Utility to simulate API delay
export const apiDelay = (ms: number = 800) => new Promise(resolve => setTimeout(resolve, ms));
