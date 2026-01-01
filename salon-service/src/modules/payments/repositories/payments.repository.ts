import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Payment } from '../schemas/payment.schema';

@Injectable()
export class PaymentsRepository extends BaseRepository<Payment> {
    constructor(
        @InjectModel(Payment.name)
        private paymentModel: Model<Payment>,
    ) {
        super(paymentModel);
    }
}
