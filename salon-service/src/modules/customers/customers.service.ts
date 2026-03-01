import { Injectable, NotFoundException } from '@nestjs/common';
import { CustomersRepository } from './repositories/customers.repository';
import { Customer } from './schemas/customer.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CustomersService {
    constructor(private readonly customersRepository: CustomersRepository) { }

    async create(customerData: any): Promise<Customer> {
        if (customerData.password) {
            customerData.password = await bcrypt.hash(customerData.password, 10);
        }
        return this.customersRepository.create(customerData);
    }

    async findAll(filter: any = {}): Promise<Customer[]> {
        return this.customersRepository.find(filter);
    }

    async findById(id: string, includePassword = false): Promise<Customer> {
        const projection = includePassword ? '+password' : null;
        const customer = await this.customersRepository.findById(id, projection);
        if (!customer) {
            throw new NotFoundException('Customer not found');
        }
        return customer;
    }

    async findByEmail(email: string, includePassword = false): Promise<Customer | null> {
        const projection = includePassword ? '+password' : null;
        return this.customersRepository.findOne({ email }, projection);
    }

    async update(id: string, updateData: any): Promise<Customer> {
        if (updateData.password) {
            updateData.password = await bcrypt.hash(updateData.password, 10);
        }
        const customer = await this.customersRepository.update({ _id: id }, updateData);
        if (!customer) {
            throw new NotFoundException('Customer not found');
        }
        return customer;
    }

    async delete(id: string): Promise<void> {
        const result = await this.customersRepository.delete({ _id: id });
        if (result.deletedCount === 0) {
            throw new NotFoundException('Customer not found');
        }
    }

    async deleteAll(): Promise<void> {
        await this.customersRepository.deleteMany({});
    }

    async count(filter: any = {}): Promise<number> {
        return this.customersRepository.count(filter);
    }
}
