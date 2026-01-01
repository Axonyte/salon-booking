import { Injectable, NotFoundException } from '@nestjs/common';
import { BarbersRepository } from './repositories/barbers.repository';
import { Barber } from './schemas/barber.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class BarbersService {
    constructor(private readonly barbersRepository: BarbersRepository) { }

    async create(barberData: any): Promise<Barber> {
        if (barberData.password) {
            barberData.password = await bcrypt.hash(barberData.password, 10);
        }
        return this.barbersRepository.create(barberData);
    }

    async findAll(filter: any = {}): Promise<Barber[]> {
        return this.barbersRepository.find(filter);
    }

    async findById(id: string): Promise<Barber> {
        const barber = await this.barbersRepository.findById(id);
        if (!barber) {
            throw new NotFoundException('Barber not found');
        }
        return barber;
    }

    async findByEmail(email: string): Promise<Barber | null> {
        return this.barbersRepository.findOne({ email });
    }

    async update(id: string, updateData: any): Promise<Barber> {
        if (updateData.password) {
            updateData.password = await bcrypt.hash(updateData.password, 10);
        }
        const barber = await this.barbersRepository.update({ _id: id }, updateData);
        if (!barber) {
            throw new NotFoundException('Barber not found');
        }
        return barber;
    }

    async delete(id: string): Promise<void> {
        const result = await this.barbersRepository.delete({ _id: id });
        if (result.deletedCount === 0) {
            throw new NotFoundException('Barber not found');
        }
    }

    async deleteAll(): Promise<void> {
        await this.barbersRepository.deleteMany({});
    }

    async count(filter: any = {}): Promise<number> {
        return this.barbersRepository.count(filter);
    }
}
