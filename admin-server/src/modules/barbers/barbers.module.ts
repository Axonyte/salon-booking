import { Module, Global } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BarbersController } from './barbers.controller';
import { BarbersService } from './barbers.service';
import { BarbersRepository } from './repositories/barbers.repository';
import { Barber, BarberSchema } from './schemas/barber.schema';
import { UsersModule } from '../users/users.module';

@Global()
@Module({
    imports: [
        MongooseModule.forFeature([{ name: Barber.name, schema: BarberSchema }]),
    ],
    controllers: [BarbersController],
    providers: [BarbersService, BarbersRepository],
    exports: [BarbersService],
})
export class BarbersModule { }
