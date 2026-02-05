import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BarbersController } from './barbers.controller';
import { BarbersService } from './barbers.service';
import { BranchesModule } from '../branches/branches.module';
import { BarbersRepository } from './repositories/barbers.repository';
import { Barber, BarberSchema } from './schemas/barber.schema';
import { Branch, BranchSchema } from '../branches/schemas/branch.schema';

import { BookingsModule } from '../bookings/bookings.module';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Barber.name, schema: BarberSchema },
            { name: Branch.name, schema: BranchSchema }
        ]),
        BranchesModule,
        BookingsModule,
    ],
    controllers: [BarbersController],
    providers: [BarbersService, BarbersRepository],
    exports: [BarbersService],
})
export class BarbersModule { }
