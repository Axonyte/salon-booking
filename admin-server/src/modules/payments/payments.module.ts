import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PaymentsService } from './payments.service';
import { PaymentsRepository } from './repositories/payments.repository';
import { Payment, PaymentSchema } from './schemas/payment.schema';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: Payment.name, schema: PaymentSchema }]),
    ],
    providers: [PaymentsService, PaymentsRepository],
    exports: [PaymentsService, PaymentsRepository],
})
export class PaymentsModule { }
