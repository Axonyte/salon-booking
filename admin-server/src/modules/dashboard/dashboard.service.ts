import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Branch } from '../branches/schemas/branch.schema';
import { User, UserRole } from '../users/schemas/user.schema';
import { Booking } from '../bookings/schemas/booking.schema';
import { Payment } from '../payments/schemas/payment.schema';
import { startOfDay, endOfDay } from 'date-fns';

@Injectable()
export class DashboardService {
    constructor(
        @InjectModel(Branch.name) private branchModel: Model<Branch>,
        @InjectModel(User.name) private userModel: Model<User>,
        @InjectModel(Booking.name) private bookingModel: Model<Booking>,
        @InjectModel(Payment.name) private paymentModel: Model<Payment>,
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
}
