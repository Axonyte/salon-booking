import { Controller, Patch, UseGuards, UseInterceptors, UploadedFile, Body, Post, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { ReqUser } from '../../../common/decorators/user.decorator';
import { UsersService } from '../../users/users.service';
import { getTranslation } from '../../../common/utils/translation.util';

@Controller('super-admin/profile')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@Auth([AdminRole.SUPER_ADMIN])
export class SuperAdminProfileController {
    constructor(private readonly usersService: UsersService) { }

    @Patch()
    async updateProfile(@ReqUser() user: any, @Body() updateDto: any) {
        return this.usersService.update(user.userId, updateDto);
    }

    @Patch('avatar')
    @UseInterceptors(FileInterceptor('file'))
    async updateAvatar(
        @ReqUser() user: any,
        @UploadedFile() file: Express.Multer.File,
    ) {
        if (!file) {
            throw new BadRequestException(getTranslation('ERROR.GENERIC.FILE_REQUIRED'));
        }

        // Orchestration: 1. Upload to storage
        // User requested subpath to be 'admin/userId'
        // We use static filename 'profile' so it auto-overwrites previous avatar
        const subPath = `admin/${user.userId}`;
        const { imageKey } = await this.usersService.uploadFile(file, subPath, {
            fileName: 'profile', // will become profile.webp
            compress: true
        });

        // 2. Update user profile with image key
        return this.usersService.update(user.userId, { avatar: imageKey });
    }

    @Post('change-password')
    async changePassword(@ReqUser() user: any, @Body() dto: any) {
        return this.usersService.changePassword(user.userId, dto);
    }
}
