import { HttpService } from '@nestjs/axios';
import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class UsersService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'admins');
    }

    async findByEmail(email: string): Promise<any> {
        return this.getCustom(`admins/email/${email}`);
    }

    async findAllSuperAdmins(): Promise<any[]> {
        return this.findAll({ role: 'SUPER_ADMIN' });
    }

    async findAllBranchAdmins(): Promise<any[]> {
        return this.findAll({ role: 'BRANCH_ADMIN' });
    }

    async changePassword(id: string, dto: any): Promise<void> {
        await this.update(id, dto);
    }

    async getPermissions(): Promise<any> {
        return this.getCustom('admins/permissions');
    }
}
