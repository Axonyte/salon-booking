import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Branch, BranchSchema } from '../branches/schemas/branch.schema';
import { Booking, BookingSchema } from '../bookings/schemas/booking.schema';
import { Payment, PaymentSchema } from '../payments/schemas/payment.schema';
import { Barber, BarberSchema } from '../barbers/schemas/barber.schema';
import { Customer, CustomerSchema } from '../customers/schemas/customer.schema';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Branch.name, schema: BranchSchema },
            { name: Booking.name, schema: BookingSchema },
            { name: Payment.name, schema: PaymentSchema },
            { name: Barber.name, schema: BarberSchema },
            { name: Customer.name, schema: CustomerSchema },
        ]),
    ],
    controllers: [DashboardController],
    providers: [DashboardService],
})
export class DashboardModule { }
