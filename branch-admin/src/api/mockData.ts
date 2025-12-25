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
    {
        id: 1,
        name: "Fadi Al-Amin",
        email: "fadi@salon.com",
        role: "Senior Stylist",
        rating: 4.9,
        bookings: 1240,
        status: "Active",
        image: "/images/user/user-01.jpg",
        bio: "Master of contemporary fades and classic beard sculpting. 10+ years in the industry with a focus on precision and detail.",
        experience: "10 Years",
        workingHours: { start: "09:00 AM", end: "06:00 PM" },
        services: ["Classic Haircut", "Beard Trim", "Full Grooming"],
        gallery: [
            "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=500",
            "https://images.unsplash.com/photo-1599351431247-f579338af7d2?q=80&w=500",
            "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=500"
        ]
    },
    {
        id: 2,
        name: "Omar Said",
        email: "omar@salon.com",
        role: "Barber",
        rating: 4.8,
        bookings: 850,
        status: "Busy",
        image: "/images/user/user-02.jpg",
        bio: "Specialist in traditional straight-razor shaves and hot towel treatments. Passionate about preserving the heritage of barbering.",
        experience: "6 Years",
        workingHours: { start: "10:00 AM", end: "07:00 PM" },
        services: ["Classic Haircut", "Beard Trim", "Shaving"],
        gallery: [
            "https://images.unsplash.com/photo-1621605815841-2dddbaa20b2a?q=80&w=500",
            "https://images.unsplash.com/photo-1593702295094-172c69a15444?q=80&w=500"
        ]
    },
    {
        id: 3,
        name: "Said Ibrahim",
        email: "said@salon.com",
        role: "Trainee Barber",
        rating: 4.5,
        bookings: 120,
        status: "Active",
        image: "/images/user/user-03.jpg",
        bio: "Rising talent with a sharp eye for modern trends. Dedicated to perfecting every cut and building lasting customer relationships.",
        experience: "2 Years",
        workingHours: { start: "11:00 AM", end: "08:00 PM" },
        services: ["Classic Haircut", "Wash & Style"],
        gallery: [
            "https://images.unsplash.com/photo-1592647425447-11e1f37c3742?q=80&w=500"
        ]
    },
];

export const SERVICES_DATA = [
    { id: 1, name: "Classic Haircut", duration: "30 min", price: "$25.00", status: "Active" },
    { id: 2, name: "Beard Trim", duration: "15 min", price: "$15.00", status: "Active" },
    { id: 3, name: "Full Grooming", duration: "60 min", price: "$50.00", status: "Active" },
    { id: 4, name: "Kids Haircut", duration: "20 min", price: "$15.00", status: "Disabled" },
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

export const PACKAGES_DATA = [
    {
        id: 1,
        name: "Full Grooming Special",
        description: "Includes a classic haircut and professional beard trim.",
        services: ["Classic Haircut", "Beard Trim"],
        price: "$35.00",
        status: "Active"
    },
    {
        id: 2,
        name: "Royal Treatment",
        description: "The ultimate salon experience with full grooming and styling.",
        services: ["Classic Haircut", "Full Grooming", "Wash & Style"],
        price: "$65.00",
        status: "Active"
    }
];

// Utility to simulate API delay
export const apiDelay = (ms: number = 800) => new Promise(resolve => setTimeout(resolve, ms));
