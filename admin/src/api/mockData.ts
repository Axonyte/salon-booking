// Centralized Mock Data for Branch Admin Panel

export const DASHBOARD_METRICS = [
    { title: "Today's Bookings", value: "24", icon: "CalenderIcon", change: "+12%", color: "brand" },
    { title: "Active Barbers", value: "6/8", icon: "GroupIcon", change: "2 on break", color: "blue" },
    { title: "Today's Revenue", value: "AED 1,240", icon: "DollarLineIcon", change: "+8%", color: "success" },
    { title: "Avg. Wait Time", value: "15m", icon: "TimeIcon", change: "-5m vs yesterday", color: "warning" },
];

export const UPCOMING_BOOKINGS = [
    // Today's bookings for testing the board
    { id: "#BK-8500", customer: "Ahmed Mansour", service: "Haircut", barber: "Fadi Al-Amin", date: "2025-12-26", startTime: "09:00", endTime: "09:30", price: "AED 30", status: "Soon" },
    { id: "#BK-8501", customer: "Mohammed Ali", service: "Beard Trim", barber: "Fadi Al-Amin", date: "2025-12-26", startTime: "10:00", endTime: "10:15", price: "AED 15", status: "Soon" },
    { id: "#BK-8502", customer: "Khalid Hassan", service: "Full Grooming", barber: "Fadi Al-Amin", date: "2025-12-26", startTime: "11:30", endTime: "12:30", price: "AED 50", status: "Ongoing" },
    { id: "#BK-8503", customer: "John Doe", service: "Wash & Style", barber: "Omar Said", date: "2025-12-26", startTime: "09:30", endTime: "10:00", price: "AED 25", status: "Soon" },
    { id: "#BK-8504", customer: "Sami Al-Ali", service: "Haircut", barber: "Omar Said", date: "2025-12-26", startTime: "11:00", endTime: "11:30", price: "AED 30", status: "Soon" },
    { id: "#BK-8505", customer: "Youssef Karim", service: "Classic Haircut", barber: "Said Ibrahim", date: "2025-12-26", startTime: "10:30", endTime: "11:00", price: "AED 25", status: "Soon" },
    { id: "#BK-8506", customer: "Rami Nasser", service: "Kids Haircut", barber: "Said Ibrahim", date: "2025-12-26", startTime: "12:00", endTime: "12:20", price: "AED 15", status: "Soon" },
    // New barbers' bookings for today
    { id: "#BK-8509", customer: "Faisal Rahman", service: "Classic Haircut", barber: "Hassan Malik", date: "2025-12-26", startTime: "09:00", endTime: "09:30", price: "AED 25", status: "Soon" },
    { id: "#BK-8510", customer: "Imran Sheikh", service: "Beard Trim", barber: "Hassan Malik", date: "2025-12-26", startTime: "10:30", endTime: "10:45", price: "AED 15", status: "Soon" },
    { id: "#BK-8511", customer: "Zain Abbas", service: "Full Grooming", barber: "Tariq Ahmed", date: "2025-12-26", startTime: "10:00", endTime: "11:00", price: "AED 50", status: "Ongoing" },
    { id: "#BK-8512", customer: "Adeel Qureshi", service: "Haircut", barber: "Tariq Ahmed", date: "2025-12-26", startTime: "11:30", endTime: "12:00", price: "AED 30", status: "Soon" },
    { id: "#BK-8513", customer: "Kamran Iqbal", service: "Kids Haircut", barber: "Bilal Khan", date: "2025-12-26", startTime: "12:30", endTime: "12:50", price: "AED 15", status: "Soon" },
    { id: "#BK-8514", customer: "Usman Farooq", service: "Classic Haircut", barber: "Bilal Khan", date: "2025-12-26", startTime: "14:00", endTime: "14:30", price: "AED 25", status: "Soon" },
    // Tomorrow's bookings
    { id: "#BK-8507", customer: "Omar Farooq", service: "Haircut", barber: "Fadi Al-Amin", date: "2025-12-27", startTime: "10:00", endTime: "10:30", price: "AED 30", status: "Soon" },
    { id: "#BK-8508", customer: "Ali Raza", service: "Beard Trim", barber: "Omar Said", date: "2025-12-27", startTime: "11:00", endTime: "11:15", price: "AED 15", status: "Soon" },
    // Past bookings for history
    { id: "#BK-8492", customer: "Ahmed Hassan", service: "Haircut", barber: "Fadi Al-Amin", date: "2025-12-25", startTime: "10:30", endTime: "11:00", price: "AED 30", status: "Completed" },
    { id: "#BK-8491", customer: "Tariq Mahmoud", service: "Wash & Style", barber: "Omar Said", date: "2025-12-25", startTime: "11:15", endTime: "11:45", price: "AED 25", status: "Completed" },
    { id: "#BK-8490", customer: "Bilal Nawaz", service: "Full Grooming", barber: "Fadi Al-Amin", date: "2025-12-24", startTime: "12:00", endTime: "13:00", price: "AED 50", status: "Completed" },
    { id: "#BK-8489", customer: "Hamza Shah", service: "Beard Trim", barber: "Said Ibrahim", date: "2025-12-24", startTime: "14:00", endTime: "14:15", price: "AED 15", status: "Cancelled" },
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
    {
        id: 4,
        name: "Hassan Malik",
        email: "hassan@salon.com",
        role: "Senior Barber",
        rating: 4.7,
        bookings: 920,
        status: "Active",
        image: "/images/user/user-04.jpg",
        bio: "Expert in classic cuts and modern styling. Known for attention to detail and customer satisfaction.",
        experience: "8 Years",
        workingHours: { start: "09:00 AM", end: "05:00 PM" },
        services: ["Classic Haircut", "Beard Trim", "Hair Coloring"],
        gallery: []
    },
    {
        id: 5,
        name: "Tariq Ahmed",
        email: "tariq@salon.com",
        role: "Barber",
        rating: 4.6,
        bookings: 650,
        status: "Active",
        image: "/images/user/user-05.jpg",
        bio: "Specializes in trendy haircuts and beard designs. Creative and always up-to-date with the latest styles.",
        experience: "4 Years",
        workingHours: { start: "10:00 AM", end: "07:00 PM" },
        services: ["Classic Haircut", "Beard Trim", "Full Grooming"],
        gallery: []
    },
    {
        id: 6,
        name: "Bilal Khan",
        email: "bilal@salon.com",
        role: "Junior Barber",
        rating: 4.4,
        bookings: 280,
        status: "Active",
        image: "/images/user/user-01.jpg",
        bio: "Enthusiastic and fast learner. Focused on delivering quality cuts at affordable prices.",
        experience: "1 Year",
        workingHours: { start: "12:00 PM", end: "08:00 PM" },
        services: ["Classic Haircut", "Kids Haircut"],
        gallery: []
    },
];

export const SERVICES_DATA = [
    { id: 1, name: "Classic Haircut", duration: "30 min", price: "AED 25.00", status: "Active" },
    { id: 2, name: "Beard Trim", duration: "15 min", price: "AED 15.00", status: "Active" },
    { id: 3, name: "Full Grooming", duration: "60 min", price: "AED 50.00", status: "Active" },
    { id: 4, name: "Kids Haircut", duration: "20 min", price: "AED 15.00", status: "Disabled" },
];

export const BRANCH_INFO = {
    name: "Salon Downtown Branch",
    address: "Dubai Mall, Fashion Avenue, UAE",
    phone: "+971 4 123 4567",
    email: "downtown@salon.com",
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
    { id: "#INV-1001", branchName: "Main Branch", customer: "Ahmed Mansour", date: "2025-05-20", amount: "AED 30.00", method: "Cash", status: "Paid" },
    { id: "#INV-1002", branchName: "Main Branch", customer: "John Doe", date: "2025-05-20", amount: "AED 25.00", method: "Card", status: "Paid" },
    { id: "#INV-1003", branchName: "Downtown Branch", customer: "Sami Al-Ali", date: "2025-05-19", amount: "AED 55.00", method: "Card", status: "Unpaid" },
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
        price: "AED 35.00",
        status: "Active"
    },
    {
        id: 2,
        name: "Royal Treatment",
        description: "The ultimate salon experience with full grooming and styling.",
        services: ["Classic Haircut", "Full Grooming", "Wash & Style"],
        price: "AED 65.00",
        status: "Active"
    }
];

// Utility to simulate API delay
export const apiDelay = (ms: number = 800) => new Promise(resolve => setTimeout(resolve, ms));
