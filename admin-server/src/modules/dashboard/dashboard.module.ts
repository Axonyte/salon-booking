import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { Branch, BranchSchema } from '../branches/schemas/branch.schema';
import { User, UserSchema } from '../users/schemas/user.schema';
import { Booking, BookingSchema } from '../bookings/schemas/booking.schema';
import { Payment, PaymentSchema } from '../payments/schemas/payment.schema';
import { Barber, BarberSchema } from '../barbers/schemas/barber.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Branch.name, schema: BranchSchema },
            { name: User.name, schema: UserSchema },
            { name: Booking.name, schema: BookingSchema },
            { name: Payment.name, schema: PaymentSchema },
            { name: Barber.name, schema: BarberSchema },
        ]),
    ],
    providers: [DashboardService],
    controllers: [DashboardController],
})
export class DashboardModule { }
