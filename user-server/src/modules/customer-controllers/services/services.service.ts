import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../../common/services/base-proxy.service';

@Injectable()
export class ServicesService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'services');
    }

    async findByBranch(branchId: string) {
        return this.findAll({ branchId });
    }
}
