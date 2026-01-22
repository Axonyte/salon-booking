import { HttpService } from '@nestjs/axios';
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';
import { lastValueFrom } from 'rxjs';
import { BranchesService } from '../branches/branches.service';
import { CustomersService } from '../customers/customers.service';
import { BarbersService } from '../barbers/barbers.service';
import { getTranslation } from '../../common/utils/translation.util';


@Injectable()
export class BookingsService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
        private readonly branchesService: BranchesService,
        private readonly customersService: CustomersService,
        private readonly barbersService: BarbersService,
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

        const bookings = await this.findAll(params);
        if (!bookings || !Array.isArray(bookings)) return [];

        // Enrich bookings
        const [branches, customers, barbers] = await Promise.all([
            this.branchesService.findAll(),
            this.customersService.findAll(),
            this.barbersService.findAll()
        ]);

        const branchMap = new Map((branches || []).map((b: any) => [b.id || b._id, b]));
        const customerMap = new Map((customers || []).map((c: any) => [c.id || c._id, c]));
        const barberMap = new Map((barbers || []).map((b: any) => [b.id || b._id, b]));

        return bookings.map(booking => ({
            ...booking,
            branch: branchMap.get(booking.branchId || booking.branch_id) || null,
            customer: customerMap.get(booking.customerId || booking.customer_id) || null,
            barber: barberMap.get(booking.barberId || booking.barber_id) || null
        }));
    }

    async findBookingById(id: string): Promise<any> {
        const booking = await this.findById(id);
        if (!booking) return null;

        // Enrich single booking
        const [branchId, customerId, barberId] = [
            booking.branchId || booking.branch_id,
            booking.customerId || booking.customer_id,
            booking.barberId || booking.barber_id
        ];

        const [branch, customer, barber] = await Promise.all([
            branchId ? this.branchesService.findById(branchId).catch(() => null) : null,
            customerId ? this.customersService.findById(customerId).catch(() => null) : null,
            barberId ? this.barbersService.findById(barberId).catch(() => null) : null
        ]);

        return {
            ...booking,
            branch,
            customer,
            barber
        };
    }

    async updateBookingStatus(id: string, status: string): Promise<any> {
        return this.update(`${id}/status`, { status });
    }

    async reassign(id: string, newBarberId: string, note?: string): Promise<any> {
        // Fetch the existing booking
        const booking = await this.findById(id);
        if (!booking) {
            throw new NotFoundException(getTranslation('ERROR.GENERIC.NOT_FOUND', { item: getTranslation('ITEM.BOOKING') }));
        }

        // Get old barber ID (handle both camelCase and snake_case)
        const oldBarberId = booking.barberId?.id || booking.barberId || booking.barber_id?.id || booking.barber_id;

        // Add to reassign history (use camelCase for new schema)
        const reassignHistory = (booking.reassignHistory || booking.reassign_history || []).map((h: any) => ({
            oldBarberId: h.oldBarberId?.id || h.oldBarberId || h.old_barber_id?.id || h.old_barber_id,
            newBarberId: h.newBarberId?.id || h.newBarberId || h.new_barber_id?.id || h.new_barber_id,
            note: h.note || '',
            timestamp: h.timestamp
        }));

        reassignHistory.push({
            oldBarberId: oldBarberId,
            newBarberId: newBarberId,
            note: note || '',
            timestamp: new Date().toISOString()
        });

        // Build update payload with camelCase fields
        const updatePayload = {
            customerId: booking.customerId?.id || booking.customerId || booking.customer_id?.id || booking.customer_id,
            branchId: booking.branchId?.id || booking.branchId || booking.branch_id?.id || booking.branch_id,
            barberId: newBarberId,
            services: (booking.services || []).map((s: any) => ({
                serviceId: s.serviceId?.id || s.serviceId || s.service_id?.id || s.service_id,
                name: s.name,
                price: s.price,
                durationMinutes: s.durationMinutes || s.duration_minutes
            })),
            packages: (booking.packages || []).map((p: any) => ({
                packageId: p.packageId?.id || p.packageId || p.package_id?.id || p.package_id,
                name: p.name,
                price: p.price,
                durationMinutes: p.durationMinutes || p.duration_minutes
            })),
            bookingDate: booking.bookingDate || booking.booking_date,
            startTime: booking.startTime || booking.start_time,
            endTime: booking.endTime || booking.end_time,
            totalDuration: booking.totalDuration || booking.total_duration,
            notes: booking.notes,
            reassignHistory: reassignHistory
        };

        return this.update(id, updatePayload);
    }

    async reschedule(id: string, rescheduleData: any): Promise<any> {
        // Fetch the existing booking
        const booking = await this.findById(id);
        if (!booking) {
            throw new NotFoundException(getTranslation('ERROR.GENERIC.NOT_FOUND', { item: getTranslation('ITEM.BOOKING') }));
        }

        // Add to reschedule history (use camelCase for new schema)
        const rescheduleHistory = (booking.rescheduleHistory || booking.reschedule_history || []).map((h: any) => ({
            oldDate: h.oldDate || h.old_date,
            oldStartTime: h.oldStartTime || h.old_start_time,
            oldEndTime: h.oldEndTime || h.old_end_time,
            newDate: h.newDate || h.new_date,
            newStartTime: h.newStartTime || h.new_start_time,
            newEndTime: h.newEndTime || h.new_end_time,
            barberId: h.barberId?.id || h.barberId || h.barber_id?.id || h.barber_id,
            note: h.note || '',
            timestamp: h.timestamp
        }));

        const currentBarberId = booking.barberId?.id || booking.barberId || booking.barber_id?.id || booking.barber_id;

        rescheduleHistory.push({
            oldDate: booking.bookingDate || booking.booking_date,
            oldStartTime: booking.startTime || booking.start_time,
            oldEndTime: booking.endTime || booking.end_time,
            newDate: rescheduleData.bookingDate || rescheduleData.booking_date,
            newStartTime: rescheduleData.startTime || rescheduleData.start_time,
            newEndTime: rescheduleData.endTime || rescheduleData.end_time,
            barberId: rescheduleData.barberId || rescheduleData.barber_id || currentBarberId,
            note: rescheduleData.note || '',
            timestamp: new Date().toISOString()
        });

        // Build update payload with camelCase fields
        const updatePayload = {
            customerId: booking.customerId?.id || booking.customerId || booking.customer_id?.id || booking.customer_id,
            branchId: booking.branchId?.id || booking.branchId || booking.branch_id?.id || booking.branch_id,
            barberId: rescheduleData.barberId || rescheduleData.barber_id || currentBarberId,
            services: (booking.services || []).map((s: any) => ({
                serviceId: s.serviceId?.id || s.serviceId || s.service_id?.id || s.service_id,
                name: s.name,
                price: s.price,
                durationMinutes: s.durationMinutes || s.duration_minutes
            })),
            packages: (booking.packages || []).map((p: any) => ({
                packageId: p.packageId?.id || p.packageId || p.package_id?.id || p.package_id,
                name: p.name,
                price: p.price,
                durationMinutes: p.durationMinutes || p.duration_minutes
            })),
            bookingDate: rescheduleData.bookingDate || rescheduleData.booking_date,
            startTime: rescheduleData.startTime || rescheduleData.start_time,
            endTime: rescheduleData.endTime || rescheduleData.end_time,
            totalDuration: booking.totalDuration || booking.total_duration,
            notes: booking.notes,
            rescheduleHistory: rescheduleHistory
        };

        return this.update(id, updatePayload);
    }

    async deleteAllBookings(): Promise<void> {
        await lastValueFrom(this.httpService.delete(`${this.fullUrl}`));
    }
}
