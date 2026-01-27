const salon1 = { uri: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2000&auto=format&fit=crop' };
const salon3 = { uri: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?q=80&w=2000&auto=format&fit=crop' };
const salonimg = { uri: 'https://images.unsplash.com/photo-1621605815841-28d944f33bb2?q=80&w=2000&auto=format&fit=crop' };

export const salons = [
    {
        id: 1,
        name: 'Hair Avenue',
        address: 'Lakewood, California',
        rating: 4.7,
        reviews: 312,
        distance: '2 km',
        image: salon1,
        img: salonimg,
        description: "Hair Avenue provides expert haircuts, styling, along with services like facials, cleanups, skincare and makeup to keep you looking your best."
    },
    {
        id: 2,
        name: 'Central Salon',
        address: 'Lakewood, California',
        rating: 4.9,
        reviews: 120,
        distance: '2.2 km',
        image: { uri: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?q=80&w=2000&auto=format&fit=crop' },
        img: salonimg,
        description: "Central Salon provides expert haircuts, styling, along with services like facials, cleanups, skincare and makeup to keep you looking your best."
    },
    {
        id: 3,
        name: 'Street Salon',
        address: 'Long Beach, California',
        rating: 4.5,
        reviews: 89,
        distance: '3.5 km',
        image: salon3,
        img: salonimg,
        description: "Street Salon provides expert haircuts, styling, along with services like facials, cleanups, skincare and makeup to keep you looking your best."
    },
];
