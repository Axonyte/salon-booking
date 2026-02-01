import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { BranchesModule } from '../branches/branches.module';
import { BookingsRepository } from './repositories/bookings.repository';
import { Booking, BookingSchema } from './schemas/booking.schema';
import { Branch, BranchSchema } from '../branches/schemas/branch.schema';
import { Barber, BarberSchema } from '../barbers/schemas/barber.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Booking.name, schema: BookingSchema },
            { name: Branch.name, schema: BranchSchema },
            { name: Barber.name, schema: BarberSchema }
        ]),
        BranchesModule,
    ],
    controllers: [BookingsController],
    providers: [BookingsService, BookingsRepository],
    exports: [BookingsService],
})
export class BookingsModule { }
