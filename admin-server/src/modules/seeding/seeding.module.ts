import { Module } from '@nestjs/common';
import { SeedingService } from './seeding.service';
import { SeedingController } from './seeding.controller';
import { UsersModule } from '../users/users.module';
import { BranchesModule } from '../branches/branches.module';
import { ServicesModule } from '../services/services.module';
import { BookingsModule } from '../bookings/bookings.module';
import { PaymentsModule } from '../payments/payments.module';
import { PackagesModule } from '../packages/packages.module';

@Module({
  imports: [UsersModule, BranchesModule, ServicesModule, BookingsModule, PaymentsModule, PackagesModule],
  controllers: [SeedingController],
  providers: [SeedingService],
  exports: [SeedingService],
})
export class SeedingModule { }
