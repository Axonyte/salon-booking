import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';

@Injectable()
export class DashboardService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'dashboard');
    }

    async getBarberDashboard(barberId: string) {
        return this.getCustom(`dashboard/barber/${barberId}`);
    }

    async getCustomerDashboard(customerId: string) {
        return this.getCustom(`dashboard/customer/${customerId}`);
    }
}
