import { Module } from '@nestjs/common';
import { SeedingService } from './seeding.service';
import { UsersModule } from '../users/users.module';
import { BranchesModule } from '../branches/branches.module';
import { ServicesModule } from '../services/services.module';
import { BarbersModule } from '../barbers/barbers.module';
import { CustomersModule } from '../customers/customers.module';
import { BookingsModule } from '../bookings/bookings.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
  imports: [UsersModule, BranchesModule, ServicesModule, BarbersModule, CustomersModule, BookingsModule, PaymentsModule],
  providers: [SeedingService],
  exports: [SeedingService],
})
export class SeedingModule { }
