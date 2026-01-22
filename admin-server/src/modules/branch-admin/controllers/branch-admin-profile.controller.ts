import { Controller, Get, Patch, Body, UseGuards, HttpCode, HttpStatus, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from '../../users/users.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { ReqUser } from '../../../common/decorators/user.decorator';
import { getTranslation } from '../../../common/utils/translation.util';


@Controller('branch-admin/profile')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@Auth([AdminRole.BRANCH_ADMIN])
export class BranchAdminProfileController {
    constructor(private readonly usersService: UsersService) { }

    @Get()
    @HttpCode(HttpStatus.OK)
    async getProfile(@ReqUser() user: any) {
        return this.usersService.findById(user.userId);
    }

    @Patch()
    @HttpCode(HttpStatus.OK)
    async updateProfile(@ReqUser() user: any, @Body() updateDto: any) {
        // Handle empty body
        if (!updateDto || typeof updateDto !== 'object') {
            updateDto = {};
        }

        // Prevent branch admins from changing their own role or branchId
        delete updateDto.role;
        delete updateDto.branchId;
        delete updateDto.permissions;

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

        const subPath = `admin/${user.userId}`;
        const { imageKey } = await this.usersService.uploadFile(file, subPath, {
            fileName: 'profile',
            compress: true
        });

        return this.usersService.update(user.userId, { avatar: imageKey });
    }

    @Patch('password')
    @HttpCode(HttpStatus.OK)
    async changePassword(@ReqUser() user: any, @Body() passwordDto: any) {
        return this.usersService.update(user.userId, { password: passwordDto.password });
    }
}
