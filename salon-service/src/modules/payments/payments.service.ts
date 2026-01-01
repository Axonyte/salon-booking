import { Injectable, NotFoundException } from '@nestjs/common';
import { PaymentsRepository } from './repositories/payments.repository';
import { Payment } from './schemas/payment.schema';

@Injectable()
export class PaymentsService {
    constructor(private readonly paymentsRepository: PaymentsRepository) { }

    async create(paymentData: any): Promise<Payment> {
        return this.paymentsRepository.create(paymentData);
    }

    async findAll(filter: any = {}): Promise<Payment[]> {
        return this.paymentsRepository.find(filter, null, {}, [
            { path: 'booking_id' },
            { path: 'customer_id' }
        ]);
    }

    async findById(id: string): Promise<Payment> {
        const payment = await this.paymentsRepository.findById(id, null, {}, [
            { path: 'booking_id' },
            { path: 'customer_id' }
        ]);
        if (!payment) {
            throw new NotFoundException('Payment not found');
        }
        return payment;
    }

    async update(id: string, updateData: any): Promise<Payment> {
        const payment = await this.paymentsRepository.update({ _id: id }, updateData);
        if (!payment) {
            throw new NotFoundException('Payment not found');
        }
        return payment;
    }

    async delete(id: string): Promise<void> {
        const result = await this.paymentsRepository.delete({ _id: id });
        if (result.deletedCount === 0) {
            throw new NotFoundException('Payment not found');
        }
    }

    async deleteAll(): Promise<void> {
        await this.paymentsRepository.deleteMany({});
    }
}
