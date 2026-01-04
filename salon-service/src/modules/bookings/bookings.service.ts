import { Injectable, NotFoundException } from '@nestjs/common';
import { BookingsRepository } from './repositories/bookings.repository';
import { Booking } from './schemas/booking.schema';
import { Types } from 'mongoose';

@Injectable()
export class BookingsService {
    constructor(private readonly bookingsRepository: BookingsRepository) { }

    async create(createBookingDto: any): Promise<Booking> {
        return this.bookingsRepository.create(createBookingDto);
    }

    async findAll(filter: any = {}): Promise<Booking[]> {
        // Debug logging
        console.log('[BOOKING-SERVICE] Incoming filter:', filter);

        // Convert string IDs to ObjectIds for proper MongoDB matching
        const mongoFilter: any = {};

        // Handle branchId - check both new (branchId) and old (branch_id) field names
        if (filter.branchId && Types.ObjectId.isValid(filter.branchId)) {
            const branchObjectId = new Types.ObjectId(filter.branchId);
            // Use $or to match either field name for backward compatibility
            mongoFilter.$or = [
                { branchId: branchObjectId },
                { branch_id: branchObjectId }
            ];
        }
        if (filter.customerId && Types.ObjectId.isValid(filter.customerId)) {
            mongoFilter.customerId = new Types.ObjectId(filter.customerId);
        }
        if (filter.barberId && Types.ObjectId.isValid(filter.barberId)) {
            mongoFilter.barberId = new Types.ObjectId(filter.barberId);
        }
        if (filter.status) {
            mongoFilter.status = filter.status;
        }

        console.log('[BOOKING-SERVICE] MongoDB filter:', JSON.stringify(mongoFilter));

        const results = await this.bookingsRepository.find(mongoFilter, null, {}, [
            { path: 'customerId' },
            { path: 'barberId' },
            { path: 'services.serviceId' },
            { path: 'packages.packageId' }
        ]);

        console.log('[BOOKING-SERVICE] Results count:', results?.length || 0);

        return results;
    }

    async findById(id: string): Promise<Booking> {
        const booking = await this.bookingsRepository.findById(id, null, {}, [
            { path: 'customerId' },
            { path: 'barberId' },
            { path: 'services.serviceId' },
            { path: 'packages.packageId' }
        ]);
        if (!booking) {
            throw new NotFoundException(`Booking with ID ${id} not found`);
        }
        return booking;
    }

    async update(id: string, updateData: any): Promise<Booking> {
        const updatedBooking = await this.bookingsRepository.update({ _id: id }, updateData);
        if (!updatedBooking) {
            throw new NotFoundException(`Booking with ID ${id} not found`);
        }
        return updatedBooking;
    }

    async delete(id: string): Promise<void> {
        const result = await this.bookingsRepository.delete({ _id: id });
        if (result.deletedCount === 0) {
            throw new NotFoundException(`Booking with ID ${id} not found`);
        }
    }

    async deleteAll(): Promise<void> {
        await this.bookingsRepository.deleteMany({});
    }
}
