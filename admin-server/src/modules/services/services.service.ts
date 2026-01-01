import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';

@Injectable()
export class ServicesService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'services');
    }

    async findAllForBranch(branchId: string | null): Promise<any[]> {
        return this.findAll({ branchId });
    }

    async updateService(id: string, updateData: any): Promise<any> {
        return this.update(id, updateData);
    }

    async deleteService(id: string): Promise<void> {
        await this.delete(id);
    }

    async deleteAllServices(): Promise<void> {
        await this.httpService.delete(`${this.fullUrl}`).toPromise();
    }
}
