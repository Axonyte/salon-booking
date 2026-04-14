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
            ]).exec()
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
            ]).exec(),
            this.bookingModel.aggregate([
                {
                    $match: {
                        branchId: bid,
                        status: { $in: ['completed', 'paid'] }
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
            ]).exec(),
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
                status: { $in: ['completed', 'paid'] }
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
                        status: { $in: ['completed', 'paid'] },
                        bookingDate: { $gte: subDays(todayStart, 30) }
                    }
                },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$bookingDate" } },
                        count: { $sum: 1 }
                    }
                }
            ]).exec()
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
                customerId: cid,
                bookingDate: { $gte: todayStart },
                status: { $in: ['confirmed', 'start'] }
            } as any).sort({ bookingDate: 1, startTime: 1 }).exec(),
            this.bookingModel.findOne({
                customerId: cid,
                status: { $in: ['completed', 'paid'] }
            } as any).sort({ bookingDate: -1 }).populate('branchId', 'name').exec(),
            this.bookingModel.countDocuments({
                customerId: cid,
                status: { $in: ['completed', 'paid'] }
            } as any),
            this.bookingModel.aggregate([
                { $match: { customerId: cid } },
                { $unwind: "$services" },
                { $group: { _id: "$services.name", count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 3 }
            ]).exec()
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

    private parseReportDaysParam(raw?: string): number {
        const parsed = raw != null && raw !== '' ? parseInt(raw, 10) : 90;
        if (!Number.isFinite(parsed) || parsed < 1) return 90;
        return Math.min(366, parsed);
    }

    // --- Global Reports ---
    async getGlobalReports(daysParam?: string) {
        const nDays = this.parseReportDaysParam(daysParam);
        const reportingOffset = nDays - 1;
        const startDate = startOfDay(subDays(new Date(), reportingOffset));

        const [
            summaryStats,
            branchAnalytics,
            barberAnalytics,
            serviceAnalytics,
            dailyRevenue,
            dailyBookings
        ] = await Promise.all([
            // Summary Stats
            this.getGlobalSummary(startDate),

            // Branch Performance (Simplified for debugging)
            this.branchModel.aggregate([
                {
                    $lookup: {
                        from: 'bookings',
                        let: { bId: '$_id' },
                        pipeline: [
                            { 
                                $match: { 
                                    $expr: { 
                                        $and: [
                                            { $eq: ['$branchId', '$$bId'] },
                                            { $gte: ['$bookingDate', startDate] },
                                            { $in: ['$status', ['completed', 'paid']] }
                                        ]
                                    }
                                } 
                            }
                        ],
                        as: 'recent_bookings'
                    }
                },
                {
                    $project: {
                        _id: { $toString: '$_id' },
                        name: 1,
                        bookings: { $size: '$recent_bookings' },
                        revenue: {
                            $reduce: {
                                input: '$recent_bookings',
                                initialValue: 0,
                                in: { 
                                    $add: [
                                        '$$value', 
                                        { $sum: { $ifNull: ['$$this.services.price', [0]] } } 
                                    ] 
                                }
                            }
                        }
                    }
                },
                { $sort: { revenue: -1, name: 1 } }
            ]).exec(),

            // Barber Performance (Detailed metrics for the new report)
            this.barberModel.aggregate([
                {
                    $lookup: {
                        from: 'bookings',
                        let: { bId: '$_id' },
                        pipeline: [
                            {
                                $match: { 
                                    $expr: { 
                                        $and: [
                                            { $eq: ['$barberId', '$$bId'] },
                                            { $gte: ['$bookingDate', startDate] }
                                        ]
                                    }
                                }
                            },
                            {
                                $lookup: {
                                    from: 'customers',
                                    localField: 'customerId',
                                    foreignField: '_id',
                                    as: 'customerDoc'
                                }
                            },
                            { $unwind: { path: '$customerDoc', preserveNullAndEmptyArrays: true } }
                        ],
                        as: 'barberBookings'
                    }
                },
                {
                    $lookup: {
                        from: 'branches',
                        localField: 'branchId',
                        foreignField: '_id',
                        as: 'branchDoc'
                    }
                },
                { $unwind: { path: '$branchDoc', preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        _id: { $toString: '$_id' },
                        name: 1,
                        branch: '$branchDoc.name',
                        branchId: { $toString: '$branchDoc._id' },
                        completed: {
                            $size: {
                                $filter: {
                                    input: '$barberBookings',
                                    as: 'b',
                                    cond: { $in: ['$$b.status', ['completed', 'paid']] }
                                }
                            }
                        },
                        cancelled: {
                            $size: {
                                $filter: {
                                    input: '$barberBookings',
                                    as: 'b',
                                    cond: { $eq: ['$$b.status', 'cancelled'] }
                                }
                            }
                        },
                        new: {
                            $size: {
                                $filter: {
                                    input: '$barberBookings',
                                    as: 'b',
                                    cond: { 
                                        $and: [
                                            { $in: ['$$b.status', ['completed', 'paid']] },
                                            { $gte: ['$$b.customerDoc.createdAt', startDate] }
                                        ]
                                    }
                                }
                            }
                        },
                        repeated: {
                            $size: {
                                $filter: {
                                    input: '$barberBookings',
                                    as: 'b',
                                    cond: { 
                                        $and: [
                                            { $in: ['$$b.status', ['completed', 'paid']] },
                                            { $lt: ['$$b.customerDoc.createdAt', startDate] }
                                        ]
                                    }
                                }
                            }
                        },
                        revenue: {
                            $reduce: {
                                input: {
                                    $filter: {
                                        input: '$barberBookings',
                                        as: 'b',
                                        cond: { $in: ['$$b.status', ['completed', 'paid']] }
                                    }
                                },
                                initialValue: 0,
                                in: { 
                                    $add: [
                                        '$$value', 
                                        { $sum: { $ifNull: ['$$this.services.price', [0]] } } 
                                    ] 
                                }
                            }
                        }
                    }
                },
                { $sort: { branch: 1, name: 1 } }
            ]).exec(),

            // Service Analytics
            this.bookingModel.aggregate([
                { $match: { status: { $in: ['completed', 'paid'] }, bookingDate: { $gte: startDate } } },
                { $unwind: '$services' },
                { $group: { _id: '$services.name', count: { $sum: 1 }, revenue: { $sum: '$services.price' } } },
                { $project: { name: '$_id', count: 1, revenue: 1 } },
                { $sort: { count: -1 } }
            ]).exec(),

            // Daily Revenue (Trends)
            this.bookingModel.aggregate([
                { $match: { status: { $in: ['completed', 'paid'] }, bookingDate: { $gte: startDate } } },
                { $unwind: '$services' },
                { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$bookingDate" } }, total: { $sum: "$services.price" } } },
                { $sort: { "_id": 1 } }
            ]).exec(),

            // Daily Bookings (Trends)
            this.bookingModel.aggregate([
                { $match: { bookingDate: { $gte: startDate }, status: { $ne: 'cancelled' } } },
                { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$bookingDate" } }, count: { $sum: 1 } } },
                { $sort: { "_id": 1 } }
            ]).exec()
        ]);

        // Diagnostic counts to verify visibility in aggregation
        const branchesFound = Array.isArray(branchAnalytics) ? branchAnalytics.length : 0;
        const barbersFound = Array.isArray(barberAnalytics) ? barberAnalytics.length : 0;

        return {
            summary: {
                ...summaryStats,
                _debug: { branchesFound, barbersFound }
            },
            branches: branchAnalytics || [],
            barbers: barberAnalytics || [],
            services: serviceAnalytics || [],
            trends: {
                dates: this.getLastNDaysLabels(nDays),
                revenue: this.fillMissingDaysN(startDate, dailyRevenue || [], 'total', nDays),
                bookings: this.fillMissingDaysN(startDate, dailyBookings || [], 'count', nDays)
            }
        };
    }

    private async getGlobalSummary(startDate?: Date) {
        const filter: any = { status: { $in: ['confirmed', 'start', 'completed', 'paid'] } };
        if (startDate) filter.bookingDate = { $gte: startDate };

        const revenueFilter: any = { status: { $in: ['completed', 'paid'] } };
        if (startDate) revenueFilter.bookingDate = { $gte: startDate };

        const [branches, bookings, barbers, customers, revenue] = await Promise.all([
            this.branchModel.countDocuments({ isActive: true }),
            this.bookingModel.countDocuments(filter),
            this.barberModel.countDocuments({ status: 'active' }),
            this.bookingModel.distinct('customerId', filter),
            this.bookingModel.aggregate([
                { $match: revenueFilter },
                { $unwind: '$services' },
                { $group: { _id: null, total: { $sum: '$services.price' } } }
            ]).exec()
        ]);

        return {
            totalBranches: branches,
            totalBookings: bookings,
            totalBarbers: barbers,
            totalCustomers: customers.length,
            totalRevenue: revenue[0]?.total || 0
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

    private getLastNDaysLabels(n: number): string[] {
        const labels: string[] = [];
        for (let i = 0; i < n; i++) {
            const date = subDays(new Date(), (n - 1) - i);
            labels.push(format(date, 'MMM dd'));
        }
        return labels;
    }

    private fillMissingDaysN(startDate: Date, data: any[], key: string, n: number): number[] {
        const trends: number[] = [];
        for (let i = 0; i < n; i++) {
            const date = subDays(new Date(), (n - 1) - i);
            const dateStr = format(date, 'yyyy-MM-dd');
            const found = data.find(d => d._id === dateStr);
            trends.push(found ? found[key] : 0);
        }
        return trends;
    }

    async getBranchReports(branchId: string, daysParam?: string) {
        const bid = new Types.ObjectId(branchId);
        const nDays = this.parseReportDaysParam(daysParam);
        const reportingOffset = nDays - 1;
        const startDate = startOfDay(subDays(new Date(), reportingOffset));

        const [
            branch,
            summaryStats,
            barberAnalytics,
            serviceAnalytics,
            dailyRevenue,
            dailyBookings
        ] = await Promise.all([
            this.branchModel.findById(bid).select('name'),
            // Branch Summary Stats
            this.getBranchSummary(branchId, startDate),

            // Barber Analytics for this branch (All barbers in branch)
            this.barberModel.aggregate([
                { $match: { branchId: bid } },
                {
                    $lookup: {
                        from: 'bookings',
                        let: { bId: '$_id' },
                        pipeline: [
                            { 
                                $match: { 
                                    $expr: { 
                                        $and: [
                                            { $eq: ['$barberId', '$$bId'] },
                                            { $gte: ['$bookingDate', startDate] },
                                            { $in: ['$status', ['completed', 'paid']] }
                                        ]
                                    }
                                } 
                            }
                        ],
                        as: 'barberBookings'
                    }
                },
                {
                    $addFields: {
                        _id: { $toString: '$_id' },
                        bookingsCount: { $size: '$barberBookings' }
                    }
                },
                {
                    $project: {
                        _id: { $toString: '$_id' },
                        name: 1,
                        bookings: { $size: '$barberBookings' },
                        revenue: {
                            $reduce: {
                                input: '$barberBookings',
                                initialValue: 0,
                                in: { 
                                    $add: [
                                        '$$value', 
                                        { $sum: { $ifNull: ['$$this.services.price', [0]] } } 
                                    ] 
                                }
                            }
                        }
                    }
                },
                { $sort: { revenue: -1, name: 1 } }
            ]).exec(),

            // Service Analytics for this branch
            this.bookingModel.aggregate([
                { $match: { branchId: bid, status: { $in: ['completed', 'paid'] }, bookingDate: { $gte: startDate } } },
                { $unwind: '$services' },
                { $group: { _id: '$services.name', count: { $sum: 1 }, revenue: { $sum: '$services.price' } } },
                { $project: { name: '$_id', count: 1, revenue: 1 } },
                { $sort: { count: -1 } }
            ]).exec(),

            // Daily Revenue (Trends) for this branch
            this.bookingModel.aggregate([
                { $match: { branchId: bid, status: { $in: ['completed', 'paid'] }, bookingDate: { $gte: startDate } } },
                { $unwind: '$services' },
                { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$bookingDate" } }, total: { $sum: "$services.price" } } },
                { $sort: { "_id": 1 } }
            ]).exec(),

            // Daily Bookings (Trends) for this branch
            this.bookingModel.aggregate([
                { $match: { branchId: bid, bookingDate: { $gte: startDate }, status: { $ne: 'cancelled' } } },
                { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$bookingDate" } }, count: { $sum: 1 } } },
                { $sort: { "_id": 1 } }
            ]).exec()
        ]);

        return {
            branch: branch,
            summary: summaryStats,
            barbers: barberAnalytics,
            services: serviceAnalytics,
            trends: {
                dates: this.getLastNDaysLabels(nDays),
                revenue: this.fillMissingDaysN(startDate, dailyRevenue, 'total', nDays),
                bookings: this.fillMissingDaysN(startDate, dailyBookings, 'count', nDays)
            }
        };
    }

    private async getBranchSummary(branchId: string, startDate?: Date) {
        const bid = new Types.ObjectId(branchId);
        const filter: any = { branchId: bid, status: { $in: ['confirmed', 'start', 'completed', 'paid'] } };
        if (startDate) filter.bookingDate = { $gte: startDate };

        const revenueFilter: any = { branchId: bid, status: { $in: ['completed', 'paid'] } };
        if (startDate) revenueFilter.bookingDate = { $gte: startDate };

        const [bookings, barbers, customers, revenue] = await Promise.all([
            this.bookingModel.countDocuments(filter),
            this.barberModel.countDocuments({ branchId: bid, status: 'active' } as any),
            this.bookingModel.distinct('customerId', filter),
            this.bookingModel.aggregate([
                { $match: revenueFilter },
                { $unwind: '$services' },
                { $group: { _id: null, total: { $sum: '$services.price' } } }
            ]).exec()
        ]);

        return {
            totalBookings: bookings,
            totalBarbers: barbers,
            totalCustomers: customers.length,
            totalRevenue: revenue[0]?.total || 0
        };
    }
}

