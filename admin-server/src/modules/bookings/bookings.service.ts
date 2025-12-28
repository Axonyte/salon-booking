import { Injectable, NotFoundException } from '@nestjs/common';
import { BookingsRepository } from './repositories/bookings.repository';
import { Schema as MongooseSchema } from 'mongoose';

@Injectable()
export class BookingsService {
    constructor(public readonly bookingsRepository: BookingsRepository) { }

    async create(createBookingDto: any) {
        return this.bookingsRepository.create(createBookingDto);
    }

    async findAll(user: any) {
        const filter: any = {};

        if (user.userType === 'ADMIN') {
            if (user.role === 'BRANCH_ADMIN') {
                filter.branch_id = user.branchId;
            }
            // SUPER_ADMIN sees everything, so no filter
        } else if (user.userType === 'BARBER') {
            filter.barber_id = user.userId;
        } else if (user.userType === 'CUSTOMER') {
            filter.customer_id = user.userId;
        }

        return this.bookingsRepository.find(filter, null, {}, [
            { path: 'customer_id' },
            { path: 'barber_id' },
            { path: 'reassign_history.old_barber_id' },
            { path: 'reassign_history.new_barber_id' },
            { path: 'reschedule_history.barber_id' }
        ]);
    }

    async findOne(id: string, user: any) {
        const booking = await this.bookingsRepository.findById(id, null, {}, [
            { path: 'customer_id' },
            { path: 'barber_id' },
            { path: 'reassign_history.old_barber_id' },
            { path: 'reassign_history.new_barber_id' },
            { path: 'reschedule_history.barber_id' }
        ]);

        if (!booking) {
            throw new NotFoundException(`Booking with ID ${id} not found`);
        }

        // Check ownership
        if (user.userType === 'ADMIN') {
            if (user.role === 'BRANCH_ADMIN' && booking.branch_id.toString() !== user.branchId) {
                throw new NotFoundException('Booking not found in your branch');
            }
        } else if (user.userType === 'BARBER' && booking.barber_id.toString() !== user.userId) {
            throw new NotFoundException('Booking not assigned to you');
        } else if (user.userType === 'CUSTOMER' && booking.customer_id.toString() !== user.userId) {
            throw new NotFoundException('Booking not found in your account');
        }

        return booking;
    }

    async updateStatus(id: string, status: string) {
        return this.bookingsRepository.update({ _id: id }, { booking_status: status });
    }

    async reassign(id: string, newBarberId: string, user: any, note?: string) {
        const booking = await this.findOne(id, user);

        const oldBarberId = booking.barber_id;

        // Add to history
        const reassignHistory = {
            old_barber_id: oldBarberId,
            new_barber_id: newBarberId,
            note: note,
            timestamp: new Date()
        };

        return this.bookingsRepository.update({ _id: id }, {
            barber_id: newBarberId as any,
            $push: { reassign_history: reassignHistory }
        });
    }

    async reschedule(id: string, rescheduleData: any, user: any) {
        const booking = await this.findOne(id, user);

        const history = {
            old_date: booking.booking_date,
            old_start_time: booking.start_time,
            old_end_time: booking.end_time,
            new_date: rescheduleData.booking_date,
            new_start_time: rescheduleData.start_time,
            new_end_time: rescheduleData.end_time,
            barber_id: rescheduleData.barber_id || booking.barber_id,
            note: rescheduleData.note,
            timestamp: new Date()
        };

        return this.bookingsRepository.update({ _id: id }, {
            booking_date: rescheduleData.booking_date,
            start_time: rescheduleData.start_time,
            end_time: rescheduleData.end_time,
            barber_id: rescheduleData.barber_id || booking.barber_id,
            $push: { reschedule_history: history }
        });
    }

    async deleteAll() {
        return this.bookingsRepository.deleteMany({});
    }
}
