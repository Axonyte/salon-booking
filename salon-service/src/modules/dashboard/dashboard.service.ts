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
                bookingDate: { $gte: todayStart, $lte: todayEnd },
                status: { $ne: 'cancelled' }
            }),
            this.paymentModel.find({
                createdAt: { $gte: todayStart, $lte: todayEnd },
                status: 'completed'
            }),
            this.bookingModel.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('branchId', 'name')
                .exec(),
            this.bookingModel.aggregate([
                {
                    $match: {
                        bookingDate: { $gte: sevenDaysAgo },
                        status: { $ne: 'cancelled' }
                    }
                },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$bookingDate" } },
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
                id: (b as any).id || b._id,
                customerId: (b as any).customerId?._id || (b as any).customerId?.id || (b as any).customerId,
                branchId: (b as any).branchId?._id || (b as any).branchId?.id || (b as any).branchId,
                barberId: (b as any).barberId?._id || (b as any).barberId?.id || (b as any).barberId,
                type: 'booking',
                title: 'New Booking',
                description: `Booking at ${(b.branchId as any)?.name || 'Branch'}`,
                time: (b as any).createdAt,
                status: (b as any).status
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
                branchId: bid,
                bookingDate: { $gte: todayStart, $lte: todayEnd },
                status: { $ne: 'cancelled' }
            } as any),
            this.paymentModel.find({
                createdAt: { $gte: todayStart, $lte: todayEnd },
                status: 'completed'
            }).populate({
                path: 'bookingId',
                match: { branchId: bid }
            } as any),
            this.barberModel.countDocuments({
                $or: [
                    { branchId: bid },
                    { branch_id: bid }
                ]
            } as any),
            this.bookingModel.distinct('customerId', { branchId: bid } as any),
            this.bookingModel.aggregate([
                {
                    $match: {
                        branchId: bid,
                        bookingDate: { $gte: sevenDaysAgo },
                        status: { $ne: 'cancelled' }
                    }
                },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$bookingDate" } },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { "_id": 1 } }
            ]),
            this.bookingModel.aggregate([
                {
                    $match: {
                        branchId: bid,
                        status: 'completed'
                    }
                },
                {
                    $group: {
                        _id: "$barberId",
                        count: { $sum: 1 }
                    }
                },
                {
                    $lookup: {
                        from: 'barbers',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'barber'
                    }
                },
                { $unwind: "$barber" },
                {
                    $project: {
                        name: "$barber.name",
                        count: 1
                    }
                },
                { $limit: 6 }
            ]),
            this.bookingModel.find({ branchId: bid } as any)
                .sort({ bookingDate: -1 })
                .limit(5)
                .populate('customerId', 'full_name')
                .populate('barberId', 'name')
                .exec()
        ]);

        const todayRevenue = todayPayments
            .filter(p => (p as any).bookingId !== null)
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
                barberActivity: barberStats.map(s => s.count),
                barberLabels: barberStats.map(s => s.name)
            },
            activity: recentBookings.map(b => ({
                id: (b as any).id || b._id,
                customerId: (b as any).customerId?._id || (b as any).customerId?.id || (b as any).customerId,
                customer: (b as any).customerId?.full_name || 'Guest',
                barberId: (b as any).barberId?._id || (b as any).barberId?.id || (b as any).barberId,
                barber: (b as any).barberId?.name || 'N/A',
                service: b.services?.[0]?.name || 'Multiple',
                time: (b as any).bookingDate,
                start_time: (b as any).startTime,
                status: (b as any).status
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
                barberId: bid,
                bookingDate: { $gte: todayStart, $lte: todayEnd },
                status: { $in: ['confirmed', 'start'] }
            } as any).sort({ startTime: 1 }).populate('customerId', 'name avatar full_name').exec(),
            this.bookingModel.countDocuments({
                barberId: bid,
                status: 'completed'
            } as any),
            this.bookingModel.find({
                barberId: bid,
                bookingDate: { $gt: todayEnd },
                status: 'confirmed'
            } as any).sort({ bookingDate: 1, startTime: 1 }).limit(5).populate('customerId', 'name avatar full_name').exec(),
            this.bookingModel.aggregate([
                {
                    $match: {
                        barberId: bid,
                        status: 'completed',
                        bookingDate: { $gte: subDays(todayStart, 30) }
                    }
                },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$bookingDate" } },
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
                id: (s as any).id || s._id,
                customer: (s as any).customerId?.name || (s as any).customerId?.full_name || 'Customer',
                customerImage: (s as any).customerId?.avatar || (s as any).customerId?.image || 'https://randomuser.me/api/portraits/men/1.jpg',
                time: `${(s as any).startTime} - ${(s as any).endTime}`,
                services: (s as any).services?.map((serv: any) => serv.name) || [],
                status: (s as any).status,
                date: format((s as any).bookingDate, 'MM-dd-yyyy')
            })),
            upcoming: upcomingBookings.map(s => ({
                id: (s as any).id || s._id,
                customer: (s as any).customerId?.name || (s as any).customerId?.full_name || 'Customer',
                customerImage: (s as any).customerId?.avatar || (s as any).customerId?.image || 'https://randomuser.me/api/portraits/men/1.jpg',
                date: format((s as any).bookingDate, 'MMM dd, yyyy'),
                time: (s as any).startTime,
                services: (s as any).services?.map((serv: any) => serv.name) || [],
                status: (s as any).status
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
                date: format((b as any).bookingDate, 'MMM dd, yyyy'),
                time: (b as any).startTime,
                branch: b.branchId,
                status: (b as any).status
            })),
            lastVisit: lastBooking ? {
                date: format((lastBooking as any).bookingDate, 'MMM dd, yyyy'),
                branch: (lastBooking.branchId as any)?.name,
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
