import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { BranchesService } from './branches.service';
import { DashboardModule } from '../dashboard/dashboard.module';

@Module({
  imports: [
    HttpModule,
    DashboardModule,
  ],
  controllers: [],
  providers: [BranchesService],
  exports: [BranchesService],
})
export class BranchesModule { }
