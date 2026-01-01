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
        return this.update(id, { barber_id: newBarberId, note });
    }

    async reschedule(id: string, rescheduleData: any): Promise<any> {
        return this.update(id, rescheduleData);
    }

    async deleteAllBookings(): Promise<void> {
        await lastValueFrom(this.httpService.delete(`${this.fullUrl}`));
    }
}
