import { Injectable, NotFoundException } from '@nestjs/common';
import { BarbersRepository } from './repositories/barbers.repository';
import { Barber } from './schemas/barber.schema';
import { hashPassword } from '../utils/password.util';

@Injectable()
export class BarbersService {
    constructor(
        private readonly barbersRepository: BarbersRepository,
    ) { }

    async create(barberData: any): Promise<Barber> {
        // 1. Hash the password for independent authentication
        if (barberData.password) {
            barberData.password = await hashPassword(barberData.password);
        }

        // 2. Create Barber profile with all UI fields
        return this.barbersRepository.create(barberData);
    }

    async findAll(): Promise<Barber[]> {
        return this.barbersRepository.findAll();
    }

    async findByBranch(branchId: string): Promise<Barber[]> {
        return this.barbersRepository.find({ branchId });
    }

    async findById(id: string): Promise<Barber | null> {
        return this.barbersRepository.findById(id);
    }

    async findByEmail(email: string): Promise<Barber | null> {
        return this.barbersRepository.findOne({ email });
    }

    async findOne(id: string, branchId: string): Promise<Barber> {
        const barber = await this.barbersRepository.findOne({ _id: id, branchId });
        if (!barber) {
            throw new NotFoundException('Barber not found in this branch');
        }
        return barber;
    }

    async update(id: string, branchId: string, updateData: any): Promise<Barber> {
        // Hash password if provided
        if (updateData.password) {
            updateData.password = await hashPassword(updateData.password);
        }

        const barber = await this.barbersRepository.update(
            { _id: id, branchId },
            updateData
        );
        if (!barber) {
            throw new NotFoundException('Barber not found in this branch');
        }
        return barber;
    }

    async delete(id: string, branchId: string): Promise<void> {
        const result = await this.barbersRepository.delete({ _id: id, branchId });
        if (result.deletedCount === 0) {
            throw new NotFoundException('Barber not found in this branch');
        }
    }

    async deleteAll(): Promise<void> {
        await this.barbersRepository.deleteMany({});
    }
}
