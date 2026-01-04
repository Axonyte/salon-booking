import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom } from 'rxjs';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { BaseProxyService } from '../../../common/services/base-proxy.service';

@Controller('branch-admin/storage')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@Auth([AdminRole.BRANCH_ADMIN])
export class BranchAdminStorageController extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'storage');
    }

    @Post('signed-url')
    async getSignedUrl(@Body('key') key: string) {
        const response = await lastValueFrom(
            this.httpService.post(`${this.baseUrl}/storage/signed-url`, { key })
        );
        return response.data;
    }
}
