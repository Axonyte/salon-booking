import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom } from 'rxjs';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { BaseProxyService } from '../../../common/services/base-proxy.service';

@Controller('super-admin/storage')
@UseGuards(JwtAuthGuard, UserTypeGuard)
export class SuperAdminStorageController extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'storage');
    }

    @Post('signed-url')
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN]) // Allow both to fetch signed URLs
    async getSignedUrl(@Body('key') key: string) {
        const response = await lastValueFrom(
            this.httpService.post(`${this.baseUrl}/storage/signed-url`, { key })
        );
        return response.data;
    }
}
