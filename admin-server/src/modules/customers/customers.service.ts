import { Injectable } from '@nestjs/common';
import { CustomersRepository } from './repositories/customers.repository';
import { Customer } from './schemas/customer.schema';
import { hashPassword } from '../utils/password.util';

@Injectable()
export class CustomersService {
    constructor(private readonly customersRepository: CustomersRepository) { }

    async findByEmail(email: string): Promise<Customer | null> {
        return this.customersRepository.findOne({ email });
    }

    async findById(id: string): Promise<Customer | null> {
        return this.customersRepository.findById(id);
    }

    async create(customerData: any): Promise<Customer> {
        if (customerData.password) {
            customerData.password = await hashPassword(customerData.password);
        }
        return this.customersRepository.create(customerData);
    }

    async findAll(): Promise<Customer[]> {
        return this.customersRepository.findAll();
    }

    async deleteAll(): Promise<void> {
        await this.customersRepository.deleteMany({});
    }
}
