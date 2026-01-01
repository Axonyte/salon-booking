import { HttpService } from '@nestjs/axios';
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';

@Injectable()
export class BranchesService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'branches');
    }

    async updateBranch(id: string, updateBranchDto: any): Promise<any> {
        return this.update(id, updateBranchDto);
    }

    async removeBranch(id: string): Promise<any> {
        return this.delete(id);
    }

    async deleteAllBranches(): Promise<void> {
        await this.httpService.delete(`${this.fullUrl}`).toPromise();
    }
}
