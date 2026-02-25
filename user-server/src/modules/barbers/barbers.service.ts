import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';
import { BarberUpdateProfileDto } from './dto/barber-update-profile.dto';

@Injectable()
export class BarbersService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'barbers');
    }

    async updateProfile(barberId: string, dto: BarberUpdateProfileDto) {
        const { availableDays, startTime, endTime, ...rest } = dto;

        const updateData: any = { ...rest };

        // If working hours info is provided, structure it
        if (availableDays || startTime || endTime) {
            updateData.workingHours = {
                availableDays,
                startTime,
                endTime,
            };
        }

        return this.update(barberId, updateData);
    }

    async findByEmail(email: string) {
        return this.getCustom(`barbers/email/${email}`);
    }

    async getAvailability(barberId: string, params: any) {
        return this.getCustom(`barbers/${barberId}/availability`, params);
    }
}
