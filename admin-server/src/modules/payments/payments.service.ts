import { Injectable } from '@nestjs/common';
import { PaymentsRepository } from './repositories/payments.repository';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Injectable()
export class PaymentsService {
    constructor(public readonly paymentsRepository: PaymentsRepository) { }

    async create(createPaymentDto: any) {
        return this.paymentsRepository.create(createPaymentDto);
    }

    async findAll() {
        return this.paymentsRepository.findAll();
    }

    async findOne(id: string) {
        return this.paymentsRepository.findById(id);
    }

    async deleteAll() {
        return this.paymentsRepository.deleteMany({});
    }
}
