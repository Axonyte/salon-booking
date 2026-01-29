import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../../common/services/base-proxy.service';

@Injectable()
export class GalleryService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'gallery');
    }

    async findByBranch(branchId: string) {
        return this.findAll({ branchId });
    }

    async findByBarber(barberId: string) {
        return this.findAll({ barberId });
    }
}
