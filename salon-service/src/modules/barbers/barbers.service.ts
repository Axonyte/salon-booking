import { Injectable, NotFoundException } from '@nestjs/common';
import { BarbersRepository } from './repositories/barbers.repository';
import { Barber } from './schemas/barber.schema';
import * as bcrypt from 'bcrypt';

import { BookingsService } from '../bookings/bookings.service';

@Injectable()
export class BarbersService {
    constructor(
        private readonly barbersRepository: BarbersRepository,
        private readonly bookingsService: BookingsService
    ) { }

    async create(barberData: any): Promise<Barber> {
        if (barberData.password) {
            barberData.password = await bcrypt.hash(barberData.password, 10);
        }
        return this.barbersRepository.create(barberData);
    }

    async findAll(filter: any = {}, populate: boolean = false): Promise<Barber[]> {
        const mongoFilter: any = { ...filter };

        // Handle branchId - check both new (branchId) and old (branch_id) field names
        const branchId = filter.branchId || filter.branch_id;
        if (branchId && typeof branchId === 'string' && branchId.match(/^[0-9a-fA-F]{24}$/)) {
            delete mongoFilter.branchId;
            delete mongoFilter.branch_id;
            mongoFilter.$or = [
                { branchId: branchId },
                { branch_id: branchId }
            ];
        }

        const populateOptions = populate ? [{ path: 'branchId', model: 'Branch' }] : null;
        return this.barbersRepository.find(mongoFilter, undefined, undefined, populateOptions as any);
    }

    async findById(id: string, includePassword = false, populate: boolean = false): Promise<Barber> {
        const projection = includePassword ? '+password' : null;
        const populateOptions = populate ? [{ path: 'branchId', model: 'Branch' }] : null;
        const barber = await this.barbersRepository.findById(id, projection, undefined, populateOptions as any);
        if (!barber) {
            throw new NotFoundException('Barber not found');
        }
        return barber;
    }

    async findByEmail(email: string, includePassword = false): Promise<Barber | null> {
        const projection = includePassword ? '+password' : null;
        return this.barbersRepository.findOne({ email }, projection);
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

    async getAvailability(id: string, params: { date?: string; startDate?: string; endDate?: string }): Promise<any[]> {
        return this.bookingsService.findAll({
            barberId: id,
            bookingDate: params.date,
            startDate: params.startDate,
            endDate: params.endDate,
            status: { $nin: ['cancelled'] }
        });
    }
}
