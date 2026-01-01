import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { BranchesService } from './branches.service';

@Module({
  imports: [
    HttpModule,
  ],
  controllers: [],
  providers: [BranchesService],
  exports: [BranchesService],
})
export class BranchesModule { }
