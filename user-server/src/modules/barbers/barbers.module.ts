import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { BarbersController } from './barbers.controller';
import { BarbersService } from './barbers.service';

@Module({
    imports: [
        HttpModule,
        ConfigModule,
    ],
    controllers: [BarbersController],
    providers: [BarbersService],
    exports: [BarbersService],
})
export class BarbersModule { }
