import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Branch } from '../branches/schemas/branch.schema';
import { User, UserRole } from '../users/schemas/user.schema';
import { Booking } from '../bookings/schemas/booking.schema';
import { Payment } from '../payments/schemas/payment.schema';
import { Barber } from '../barbers/schemas/barber.schema';
import { startOfDay, endOfDay } from 'date-fns';

@Injectable()
export class DashboardService {
    constructor(
        @InjectModel(Branch.name) private branchModel: Model<Branch>,
        @InjectModel(User.name) private userModel: Model<User>,
        @InjectModel(Booking.name) private bookingModel: Model<Booking>,
        @InjectModel(Payment.name) private paymentModel: Model<Payment>,
        @InjectModel(Barber.name) private barberModel: Model<Barber>,
    ) { }

    async getSuperAdminStats() {
        const todayStart = startOfDay(new Date());
        const todayEnd = endOfDay(new Date());

        const [totalBranches, totalAdmins, todayBookings, todayPayments] = await Promise.all([
            this.branchModel.countDocuments(),
            this.userModel.countDocuments({ role: UserRole.BRANCH_ADMIN }),
            this.bookingModel.countDocuments({
                booking_date: { $gte: todayStart, $lte: todayEnd },
                booking_status: { $ne: 'cancelled' },
            }),
            this.paymentModel.find({
                createdAt: { $gte: todayStart, $lte: todayEnd },
                status: 'completed',
            }),
        ]);

        const todayRevenue = todayPayments.reduce((sum, p) => sum + p.amount, 0);

        return {
            totalBranches,
            totalAdmins,
            todayBookings,
            todayRevenue,
        };
    }

    async getBranchAdminStats(branchId: string) {
        const todayStart = startOfDay(new Date());
        const todayEnd = endOfDay(new Date());

        const [todayBookings, todayPayments, totalBarbers, branchBookingCustomers] = await Promise.all([
            // 1. Today's Bookings (Confirmed/Started/Completed)
            this.bookingModel.countDocuments({
                branch_id: new Types.ObjectId(branchId),
                booking_date: { $gte: todayStart, $lte: todayEnd },
                booking_status: { $ne: 'cancelled' },
            } as any),
            // 2. Today's Revenue (Completed Payments for this branch's bookings)
            this.paymentModel.find({
                createdAt: { $gte: todayStart, $lte: todayEnd },
                status: 'completed'
            } as any).populate({
                path: 'booking_id',
                match: { branch_id: new Types.ObjectId(branchId) }
            }),
            // 3. Active Barbers in this branch
            this.barberModel.countDocuments({
                branchId: branchId, // In Barber schema this is a string
                status: 'active'
            }),
            // 4. Unique customers who have booked in this branch
            this.bookingModel.distinct('customer_id', { branch_id: new Types.ObjectId(branchId) } as any)
        ]);

        // Filter payments where the booking actually belongs to this branch
        const branchRevenue = todayPayments
            .filter(p => p.booking_id !== null)
            .reduce((sum, p) => sum + p.amount, 0);

        return {
            todayBookings,
            todayRevenue: branchRevenue,
            activeBarbers: totalBarbers,
            totalCustomers: branchBookingCustomers.length
        };
    }

    async getRecentActivity() {
        // Fetch recent bookings as activity
        const recentBookings = await this.bookingModel
            .find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('branch_id', 'name')
            .exec();

        return recentBookings.map((b) => ({
            action: 'New booking',
            branch: (b.branch_id as any)?.name || 'Unknown Branch',
            time: b['createdAt'],
            status: b.booking_status,
        }));
    }

    async getBranchRecentActivity(branchId: string) {
        // Fetch recent bookings for this branch
        const recentBookings = await this.bookingModel
            .find({ branch_id: new Types.ObjectId(branchId) } as any)
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('customer_id', 'name')
            .populate('barber_id', 'name')
            .exec();

        return recentBookings.map((b) => ({
            id: b._id,
            action: 'New booking',
            customer: (b.customer_id as any)?.name || 'Guest',
            barber: (b.barber_id as any)?.name || 'Unknown',
            service: b.services?.[0]?.name || 'N/A',
            time: b.booking_date,
            start_time: b.start_time,
            end_time: b.end_time,
            status: b.booking_status,
        }));
    }

    async getBranchChartData(branchId: string) {
        const sevenDaysAgo = startOfDay(new Date());
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

        // 1. Booking Trends (Last 7 days)
        const dailyBookings = await this.bookingModel.aggregate([
            {
                $match: {
                    branch_id: new Types.ObjectId(branchId),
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
        ]);

        // Fill in missing days with 0
        const bookingTrends: number[] = [];
        for (let i = 0; i < 7; i++) {
            const date = new Date(sevenDaysAgo);
            date.setDate(date.getDate() + i);
            const dateStr = date.toISOString().split('T')[0];
            const found = dailyBookings.find(d => d._id === dateStr);
            bookingTrends.push(found ? found.count : 0);
        }

        // 2. Barber Activity (Total bookings per active barber)
        const barberStats = await this.bookingModel.aggregate([
            {
                $match: {
                    branch_id: new Types.ObjectId(branchId),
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
        ]);

        return {
            bookingTrends,
            barberActivity: barberStats.map(s => s.count).length > 0 ? barberStats.map(s => s.count) : [0, 0, 0, 0, 0, 0]
        };
    }
}
