import { HttpService } from '@nestjs/axios';
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class BookingsService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'bookings');
    }

    async findAllBookings(user: any): Promise<any[]> {
        const params: any = {};

        if (user.userType === 'ADMIN') {
            if (user.role === 'BRANCH_ADMIN') {
                params.branchId = user.branchId;
            }
        } else if (user.userType === 'BARBER') {
            params.barberId = user.userId;
        } else if (user.userType === 'CUSTOMER') {
            params.customerId = user.userId;
        }

        return this.findAll(params);
    }

    async findBookingById(id: string): Promise<any> {
        return this.findById(id);
    }

    async updateBookingStatus(id: string, status: string): Promise<any> {
        return this.update(`${id}/status`, { status });
    }

    async reassign(id: string, newBarberId: string, note?: string): Promise<any> {
        // Fetch the existing booking
        const booking = await this.findById(id);
        if (!booking) {
            throw new NotFoundException('Booking not found');
        }

        // Get old barber ID
        const oldBarberId = booking.barber_id?.id || booking.barber_id;

        // Add to reassign history
        const reassignHistory = (booking.reassign_history || []).map(h => ({
            old_barber_id: h.old_barber_id?.id || h.old_barber_id,
            new_barber_id: h.new_barber_id?.id || h.new_barber_id,
            note: h.note || '',
            timestamp: h.timestamp
        }));

        reassignHistory.push({
            old_barber_id: oldBarberId,
            new_barber_id: newBarberId,
            note: note || '',
            timestamp: new Date().toISOString()
        });

        // Build update payload with all required fields cleaned
        const updatePayload = {
            customer_id: booking.customer_id?._id || booking.customer_id,
            branch_id: booking.branch_id?._id || booking.branch_id,
            barber_id: newBarberId,
            services: (booking.services || []).map(s => ({
                service_id: s.service_id?._id || s.service_id,
                name: s.name,
                price: s.price,
                duration_minutes: s.duration_minutes
            })),
            packages: (booking.packages || []).map(p => ({
                package_id: p.package_id?._id || p.package_id,
                name: p.name,
                price: p.price,
                duration_minutes: p.duration_minutes
            })),
            booking_date: booking.booking_date,
            start_time: booking.start_time,
            end_time: booking.end_time,
            total_duration: booking.total_duration,
            notes: booking.notes,
            reassign_history: reassignHistory
        };

        return this.update(id, updatePayload);
    }

    async reschedule(id: string, rescheduleData: any): Promise<any> {
        // Fetch the existing booking
        const booking = await this.findById(id);
        if (!booking) {
            throw new NotFoundException('Booking not found');
        }

        // Add to reschedule history
        const rescheduleHistory = (booking.reschedule_history || []).map(h => ({
            old_date: h.old_date,
            old_start_time: h.old_start_time,
            old_end_time: h.old_end_time,
            new_date: h.new_date,
            new_start_time: h.new_start_time,
            new_end_time: h.new_end_time,
            barber_id: h.barber_id?.id || h.barber_id,
            note: h.note || '',
            timestamp: h.timestamp
        }));

        rescheduleHistory.push({
            old_date: booking.booking_date,
            old_start_time: booking.start_time,
            old_end_time: booking.end_time,
            new_date: rescheduleData.booking_date,
            new_start_time: rescheduleData.start_time,
            new_end_time: rescheduleData.end_time,
            barber_id: rescheduleData.barber_id || booking.barber_id?.id || booking.barber_id,
            note: rescheduleData.note || '',
            timestamp: new Date().toISOString()
        });

        // Build update payload with all required fields cleaned
        const updatePayload = {
            customer_id: booking.customer_id?.id || booking.customer_id,
            branch_id: booking.branch_id?.id || booking.branch_id,
            barber_id: rescheduleData.barber_id || booking.barber_id?.id || booking.barber_id,
            services: (booking.services || []).map(s => ({
                service_id: s.service_id?.id || s.service_id,
                name: s.name,
                price: s.price,
                duration_minutes: s.duration_minutes
            })),
            packages: (booking.packages || []).map(p => ({
                package_id: p.package_id?.id || p.package_id,
                name: p.name,
                price: p.price,
                duration_minutes: p.duration_minutes
            })),
            booking_date: rescheduleData.booking_date,
            start_time: rescheduleData.start_time,
            end_time: rescheduleData.end_time,
            total_duration: booking.total_duration,
            notes: booking.notes,
            reschedule_history: rescheduleHistory
        };

        return this.update(id, updatePayload);
    }

    async deleteAllBookings(): Promise<void> {
        await lastValueFrom(this.httpService.delete(`${this.fullUrl}`));
    }
}
