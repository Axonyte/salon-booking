import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { BookingsRepository } from './repositories/bookings.repository';
import { Booking } from './schemas/booking.schema';
import { Types } from 'mongoose';

@Injectable()
export class BookingsService {
    constructor(private readonly bookingsRepository: BookingsRepository) { }

    async create(createBookingDto: any): Promise<Booking> {
        await this.validateConflict(createBookingDto);
        return this.bookingsRepository.create(createBookingDto);
    }

    async findAll(filter: any = {}, populate: boolean = false): Promise<Booking[]> {
        // Debug logging
        console.log('[BOOKING-SERVICE] Incoming filter:', filter, 'populate:', populate);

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
        if (filter.bookingDate) {
            const date = new Date(filter.bookingDate);
            const startOfDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0));
            const endOfDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 23, 59, 59, 999));

            mongoFilter.bookingDate = {
                $gte: startOfDay,
                $lte: endOfDay
            };
        } else if (filter.startDate || filter.endDate) {
            mongoFilter.bookingDate = {};
            if (filter.startDate) {
                const date = new Date(filter.startDate);
                mongoFilter.bookingDate.$gte = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0));
            }
            if (filter.endDate) {
                const date = new Date(filter.endDate);
                mongoFilter.bookingDate.$lte = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 23, 59, 59, 999));
            }
        }

        console.log('[BOOKING-SERVICE] MongoDB filter:', JSON.stringify(mongoFilter));

        const populateOptions = populate ? [
            { path: 'branchId', model: 'Branch' },
            { path: 'customerId', model: 'Customer' },
            { path: 'barberId', model: 'Barber' }
        ] : null;

        const results = await this.bookingsRepository.find(mongoFilter, undefined, undefined, populateOptions as any);

        console.log('[BOOKING-SERVICE] Results count:', results?.length || 0);

        return results;
    }

    async findById(id: string, populate: boolean = false): Promise<Booking> {
        const populateOptions = populate ? [
            { path: 'branchId', model: 'Branch' },
            { path: 'customerId', model: 'Customer' },
            { path: 'barberId', model: 'Barber' }
        ] : null;

        const booking = await this.bookingsRepository.findById(id, undefined, undefined, populateOptions as any);
        if (!booking) {
            throw new NotFoundException(`Booking with ID ${id} not found`);
        }
        return booking;
    }

    async update(id: string, updateData: any): Promise<Booking> {
        await this.validateConflict(updateData, id);
        const updatedBooking = await this.bookingsRepository.update({ _id: id }, updateData);
        if (!updatedBooking) {
            throw new NotFoundException(`Booking with ID ${id} not found`);
        }
        return updatedBooking;
    }

    private async validateConflict(data: any, excludeId?: string): Promise<void> {
        const barberId = data.barberId || data.barber_id;
        const bookingDate = data.bookingDate || data.booking_date;
        const startTime = data.startTime || data.start_time;
        const endTime = data.endTime || data.end_time;

        if (!barberId || !bookingDate || !startTime || !endTime) {
            return; // Not enough data to check for conflict (might be a partial update of other fields)
        }

        const date = new Date(bookingDate);
        date.setHours(0, 0, 0, 0);

        const mongoFilter: any = {
            barberId: new Types.ObjectId(barberId),
            bookingDate: date,
            status: { $nin: ['cancelled'] }
        };

        if (excludeId) {
            mongoFilter._id = { $ne: new Types.ObjectId(excludeId) };
        }

        const existingBookings = await this.bookingsRepository.find(mongoFilter);

        for (const b of existingBookings) {
            const bStart = (b as any).startTime || (b as any).start_time;
            const bEnd = (b as any).endTime || (b as any).end_time;

            if (this.checkOverlap(startTime, endTime, bStart, bEnd)) {
                throw new ConflictException(`Time conflict with another booking for this barber at ${bStart} - ${bEnd}`);
            }
        }
    }

    private checkOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
        const s1 = this.timeToMinutes(start1);
        const e1 = this.timeToMinutes(end1);
        const s2 = this.timeToMinutes(start2);
        const e2 = this.timeToMinutes(end2);
        return s1 < e2 && e1 > s2;
    }

    private timeToMinutes(time: string): number {
        if (!time) return 0;
        const amPmMatch = time.match(/^(\d{1,2}):(\d{1,2})\s(AM|PM)$/i);
        if (amPmMatch) {
            let [_, hoursStr, minutesStr, period] = amPmMatch;
            let hours = parseInt(hoursStr, 10);
            let minutes = parseInt(minutesStr, 10);
            if (period.toUpperCase() === "PM" && hours < 12) hours += 12;
            if (period.toUpperCase() === "AM" && hours === 12) hours = 0;
            return hours * 60 + minutes;
        }
        const militaryMatch = time.match(/^(\d{1,2}):(\d{1,2})$/);
        if (militaryMatch) {
            return parseInt(militaryMatch[1], 10) * 60 + parseInt(militaryMatch[2], 10);
        }
        return 0;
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
