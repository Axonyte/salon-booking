import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Booking } from '../schemas/booking.schema';

@Injectable()
export class BookingsRepository extends BaseRepository<Booking> {
    constructor(
        @InjectModel(Booking.name)
        private bookingModel: Model<Booking>,
    ) {
        super(bookingModel);
    }
}
