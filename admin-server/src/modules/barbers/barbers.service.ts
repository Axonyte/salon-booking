import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';

@Injectable()
export class BarbersService extends BaseProxyService {
    constructor(
        httpService: HttpService,
        configService: ConfigService,
    ) {
        super(httpService, configService, 'barbers');
    }

    async findAllByBranch(branchId?: string): Promise<any[]> {
        const params = branchId ? { branchId } : {};
        return this.findAll(params);
    }

    async resetPassword(id: string, password: string): Promise<any> {
        try {
            const response = await this.httpService.post(`${this.fullUrl}/${id}/reset-password`, { password }).toPromise();
            return response?.data;
        } catch (error) {
            this.handleError(error);
        }
    }
}
