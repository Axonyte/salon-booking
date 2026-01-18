import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { BarbersService } from './barbers.service';

import { BranchesModule } from '../branches/branches.module';

@Module({
    imports: [HttpModule, BranchesModule],
    controllers: [],
    providers: [BarbersService],
    exports: [BarbersService],
})
export class BarbersModule { }
