import { Module } from '@nestjs/common';
import { SeedingService } from './seeding.service';
import { UsersModule } from '../users/users.module';
import { BranchesModule } from '../branches/branches.module';

@Module({
  imports: [UsersModule, BranchesModule],
  providers: [SeedingService],
  exports: [SeedingService],
})
export class SeedingModule { }
