import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class PaymentsService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'payments');
    }

    async updatePaymentStatus(id: string, status: string): Promise<any> {
        return this.update(`${id}/status`, { status });
    }

    async deleteAllPayments(): Promise<void> {
        await lastValueFrom(this.httpService.delete(`${this.fullUrl}`));
    }
}
