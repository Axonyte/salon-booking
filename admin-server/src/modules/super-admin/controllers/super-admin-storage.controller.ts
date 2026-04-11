import { BadRequestException, Body, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom } from 'rxjs';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../../common/guards/super-admin-access.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { SuperAdminAccess } from '../../../common/decorators/super-admin-access.decorator';
import { BaseProxyService } from '../../../common/services/base-proxy.service';
import { UsersService } from '../../users/users.service';

@Controller('super-admin/storage')
@UseGuards(JwtAuthGuard, UserTypeGuard)
export class SuperAdminStorageController extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
        private readonly usersService: UsersService,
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

    @Post('upload')
    @UseGuards(SuperAdminAccessGuard)
    @Auth([AdminRole.SUPER_ADMIN])
    @SuperAdminAccess({ permission: 'branch_management' })
    @UseInterceptors(FileInterceptor('file'))
    async uploadFile(
        @UploadedFile() file: Express.Multer.File,
        @Body('subPath') subPath: string,
    ) {
        if (!file) {
            throw new BadRequestException('File is required');
        }
        const path = typeof subPath === 'string' ? subPath.trim() : '';
        if (!path) {
            throw new BadRequestException('subPath is required');
        }
        return this.usersService.uploadFile(file, path);
    }
}
