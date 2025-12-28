import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { BookingsRepository } from './repositories/bookings.repository';
import { Booking, BookingSchema } from './schemas/booking.schema';
import { CustomersModule } from '../customers/customers.module';
import { BranchesModule } from '../branches/branches.module';
import { BarbersModule } from '../barbers/barbers.module';
import { ServicesModule } from '../services/services.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: Booking.name, schema: BookingSchema }]),
        CustomersModule,
        BranchesModule,
        BarbersModule,
        ServicesModule,
        PaymentsModule,
    ],
    controllers: [BookingsController],
    providers: [BookingsService, BookingsRepository],
    exports: [BookingsService, BookingsRepository],
})
export class BookingsModule { }
