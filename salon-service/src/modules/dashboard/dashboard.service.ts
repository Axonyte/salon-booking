import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Branch } from '../branches/schemas/branch.schema';
import { Booking } from '../bookings/schemas/booking.schema';
import { Payment } from '../payments/schemas/payment.schema';
import { Barber } from '../barbers/schemas/barber.schema';
import { Customer } from '../customers/schemas/customer.schema';
import { startOfDay, endOfDay, subDays, format } from 'date-fns';

@Injectable()
export class DashboardService {
    constructor(
        @InjectModel(Branch.name) private branchModel: Model<Branch>,
        @InjectModel(Booking.name) private bookingModel: Model<Booking>,
        @InjectModel(Payment.name) private paymentModel: Model<Payment>,
        @InjectModel(Barber.name) private barberModel: Model<Barber>,
        @InjectModel(Customer.name) private customerModel: Model<Customer>,
    ) { }

    // --- Super Admin Dashboard ---
    async getSuperAdminDashboard() {
        const todayStart = startOfDay(new Date());
        const todayEnd = endOfDay(new Date());
        const sevenDaysAgo = startOfDay(subDays(new Date(), 6));

        const [totalBranches, totalBookings, todayBookings, todayPayments, recentBookings, dailyStats] = await Promise.all([
            this.branchModel.countDocuments(),
            this.bookingModel.countDocuments(),
            this.bookingModel.countDocuments({
                booking_date: { $gte: todayStart, $lte: todayEnd },
                booking_status: { $ne: 'cancelled' }
            }),
            this.paymentModel.find({
                createdAt: { $gte: todayStart, $lte: todayEnd },
                status: 'completed'
            }),
            this.bookingModel.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('branch_id', 'name')
                .exec(),
            this.bookingModel.aggregate([
                {
                    $match: {
                        booking_date: { $gte: sevenDaysAgo },
                        booking_status: { $ne: 'cancelled' }
                    }
                },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$booking_date" } },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { "_id": 1 } }
            ])
        ]);

        const todayRevenue = todayPayments.reduce((sum, p) => sum + p.amount, 0);

        // Fill missing days
        const trends = this.fillMissingDays(sevenDaysAgo, dailyStats);

        return {
            stats: {
                totalBranches,
                totalBookings,
                todayBookings,
                todayRevenue,
            },
            recentActivity: recentBookings.map(b => ({
                id: b._id,
                type: 'booking',
                title: 'New Booking',
                description: `Booking at ${(b.branch_id as any)?.name || 'Branch'}`,
                time: (b as any).createdAt,
                status: b.booking_status
            })),
            charts: {
                bookingTrends: trends
            }
        };
    }

    // --- Branch Admin Dashboard ---
    async getBranchAdminDashboard(branchId: string) {
        // Validate branchId
        if (!branchId || !Types.ObjectId.isValid(branchId)) {
            return {
                stats: { todayBookings: 0, todayRevenue: 0, activeBarbers: 0, totalCustomers: 0 },
                charts: { bookingTrends: [0, 0, 0, 0, 0, 0, 0], barberActivity: [] },
                activity: []
            };
        }

        const bid = new Types.ObjectId(branchId);
        const todayStart = startOfDay(new Date());
        const todayEnd = endOfDay(new Date());
        const sevenDaysAgo = startOfDay(subDays(new Date(), 6));

        const [todayBookings, todayPayments, totalBarbers, branchCustomers, dailyStats, barberStats, recentBookings] = await Promise.all([
            this.bookingModel.find({
                branch_id: bid,
                booking_date: { $gte: todayStart, $lte: todayEnd },
                booking_status: { $ne: 'cancelled' }
            } as any),
            this.paymentModel.find({
                createdAt: { $gte: todayStart, $lte: todayEnd },
                status: 'completed'
            }).populate({
                path: 'booking_id',
                match: { branch_id: bid }
            } as any),
            this.barberModel.countDocuments({ branch_id: bid }),
            this.bookingModel.distinct('customer_id', { branch_id: bid } as any),
            this.bookingModel.aggregate([
                {
                    $match: {
                        branch_id: bid,
                        booking_date: { $gte: sevenDaysAgo },
                        booking_status: { $ne: 'cancelled' }
                    }
                },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$booking_date" } },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { "_id": 1 } }
            ]),
            this.bookingModel.aggregate([
                {
                    $match: {
                        branch_id: bid,
                        booking_status: 'completed'
                    }
                },
                {
                    $group: {
                        _id: "$barber_id",
                        count: { $sum: 1 }
                    }
                },
                { $limit: 6 }
            ]),
            this.bookingModel.find({ branch_id: bid } as any)
                .sort({ booking_date: -1 })
                .limit(5)
                .populate('customer_id', 'full_name')
                .populate('barber_id', 'name')
                .exec()
        ]);

        const todayRevenue = todayPayments
            .filter(p => p.booking_id !== null)
            .reduce((sum, p) => sum + p.amount, 0);

        const trends = this.fillMissingDays(sevenDaysAgo, dailyStats);

        return {
            stats: {
                todayBookings: todayBookings.length,
                todayRevenue,
                activeBarbers: totalBarbers,
                totalCustomers: branchCustomers.length
            },
            charts: {
                bookingTrends: trends,
                barberActivity: barberStats.map(s => s.count)
            },
            activity: recentBookings.map(b => ({
                id: (b as any).id || b._id,
                customer: (b.customer_id as any)?.full_name || 'Guest',
                barber: (b.barber_id as any)?.name || 'N/A',
                service: b.services?.[0]?.name || 'Multiple',
                time: b.booking_date,
                start_time: (b as any).start_time,
                status: b.booking_status
            }))
        };
    }

    // --- Barber Dashboard ---
    async getBarberDashboard(barberId: string) {
        const bid = new Types.ObjectId(barberId);
        const todayStart = startOfDay(new Date());
        const todayEnd = endOfDay(new Date());

        const [todaySchedule, totalCompleted, upcomingBookings, monthStats] = await Promise.all([
            this.bookingModel.find({
                barber_id: bid,
                booking_date: { $gte: todayStart, $lte: todayEnd },
                booking_status: { $in: ['confirmed', 'start'] }
            } as any).sort({ start_time: 1 }).exec(),
            this.bookingModel.countDocuments({
                barber_id: bid,
                booking_status: 'completed'
            } as any),
            this.bookingModel.find({
                barber_id: bid,
                booking_date: { $gt: todayEnd },
                booking_status: 'confirmed'
            } as any).sort({ booking_date: 1, start_time: 1 }).limit(5).exec(),
            this.bookingModel.aggregate([
                {
                    $match: {
                        barber_id: bid,
                        booking_status: 'completed',
                        booking_date: { $gte: subDays(todayStart, 30) }
                    }
                },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$booking_date" } },
                        count: { $sum: 1 }
                    }
                }
            ])
        ]);

        return {
            stats: {
                todayBookings: todaySchedule.length,
                totalLifetimeBookings: totalCompleted,
                rating: 4.8, // Placeholder
            },
            todaySchedule: todaySchedule.map(s => ({
                id: s._id,
                customer: s.customer_id, // IDs for now
                time: `${s.start_time} - ${s.end_time}`,
                service: s.services?.[0]?.name || 'N/A',
                status: s.booking_status
            })),
            upcoming: upcomingBookings.map(s => ({
                id: s._id,
                date: format(s.booking_date, 'MMM dd, yyyy'),
                time: s.start_time,
                service: s.services?.[0]?.name || 'N/A'
            })),
            performance: monthStats
        };
    }

    // --- Customer Dashboard ---
    async getCustomerDashboard(customerId: string) {
        const cid = new Types.ObjectId(customerId);
        const todayStart = startOfDay(new Date());

        const [upcomingBookings, lastBooking, totalBookings, topServices] = await Promise.all([
            this.bookingModel.find({
                customer_id: cid,
                booking_date: { $gte: todayStart },
                booking_status: { $in: ['confirmed', 'start'] }
            } as any).sort({ booking_date: 1, start_time: 1 }).exec(),
            this.bookingModel.findOne({
                customer_id: cid,
                booking_status: 'completed'
            } as any).sort({ booking_date: -1 }).populate('branch_id', 'name').exec(),
            this.bookingModel.countDocuments({
                customer_id: cid,
                booking_status: 'completed'
            } as any),
            this.bookingModel.aggregate([
                { $match: { customer_id: cid } },
                { $unwind: "$services" },
                { $group: { _id: "$services.name", count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 3 }
            ])
        ]);

        return {
            stats: {
                totalVisits: totalBookings,
                loyaltyPoints: totalBookings * 10, // Example logic
                onboardingComplete: true
            },
            upcoming: upcomingBookings.map(b => ({
                id: b._id,
                date: format(b.booking_date, 'MMM dd, yyyy'),
                time: b.start_time,
                branch: b.branch_id,
                status: b.booking_status
            })),
            lastVisit: lastBooking ? {
                date: format(lastBooking.booking_date, 'MMM dd, yyyy'),
                branch: (lastBooking.branch_id as any)?.name,
                service: lastBooking.services?.[0]?.name
            } : null,
            favorites: topServices.map(s => s._id)
        };
    }

    private fillMissingDays(startDate: Date, data: any[]): number[] {
        const trends: number[] = [];
        for (let i = 0; i < 7; i++) {
            const date = subDays(new Date(), 6 - i);
            const dateStr = format(date, 'yyyy-MM-dd');
            const found = data.find(d => d._id === dateStr);
            trends.push(found ? found.count : 0);
        }
        return trends;
    }
}
