import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [
        HttpModule,
        ConfigModule,
    ],
    controllers: [BookingsController],
    providers: [BookingsService],
    exports: [BookingsService],
})
export class BookingsModule { }
