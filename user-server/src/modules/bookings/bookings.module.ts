import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { BookingsService } from './bookings.service';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [
        HttpModule,
        ConfigModule,
    ],
    controllers: [],
    providers: [BookingsService],
    exports: [BookingsService],
})
export class BookingsModule { }
