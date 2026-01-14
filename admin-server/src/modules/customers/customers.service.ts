import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';

@Injectable()
export class CustomersService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'customers');
    }

    async getBookings(customerId: string): Promise<any[]> {
        return this.getCustom('bookings', { customerId });
    }
}
