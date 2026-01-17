import { Module, forwardRef } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { BookingsService } from './bookings.service';
import { BranchesModule } from '../branches/branches.module';
import { ServicesModule } from '../services/services.module';
import { PaymentsModule } from '../payments/payments.module';
import { CustomersModule } from '../customers/customers.module';
import { BarbersModule } from '../barbers/barbers.module';

@Module({
    imports: [
        HttpModule,
        forwardRef(() => BranchesModule),
        forwardRef(() => ServicesModule),
        forwardRef(() => PaymentsModule),
        CustomersModule,
        BarbersModule,
    ],
    controllers: [],
    providers: [BookingsService],
    exports: [BookingsService],
})
export class BookingsModule { }
