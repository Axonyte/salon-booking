import { Injectable, NotFoundException } from '@nestjs/common';
import { BookingsRepository } from './repositories/bookings.repository';
import { Booking } from './schemas/booking.schema';

@Injectable()
export class BookingsService {
    constructor(private readonly bookingsRepository: BookingsRepository) { }

    async create(createBookingDto: any): Promise<Booking> {
        return this.bookingsRepository.create(createBookingDto);
    }

    async findAll(filter: any = {}): Promise<Booking[]> {
        return this.bookingsRepository.find(filter, null, {}, [
            { path: 'customer_id' },
            { path: 'barber_id' },
            { path: 'services.service_id' },
            { path: 'packages.package_id' }
        ]);
    }

    async findById(id: string): Promise<Booking> {
        const booking = await this.bookingsRepository.findById(id, null, {}, [
            { path: 'customer_id' },
            { path: 'barber_id' },
            { path: 'services.service_id' },
            { path: 'packages.package_id' }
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
