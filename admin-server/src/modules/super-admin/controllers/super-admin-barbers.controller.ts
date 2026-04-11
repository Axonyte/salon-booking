import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { BarbersService } from '../../barbers/barbers.service';
import { UsersService } from '../../users/users.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { getTranslation } from '../../../common/utils/translation.util';

@Controller('super-admin/barbers')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
@Auth([AdminRole.SUPER_ADMIN])
export class SuperAdminBarbersController {
    constructor(
        private readonly barbersService: BarbersService,
        private readonly usersService: UsersService,
    ) { }

    @Post()
    @SuperAdminAccess({ permission: 'branch_management' })
    async create(@Body() createBarberDto: any) {
        return this.barbersService.create(createBarberDto);
    }

    @Get()
    @SuperAdminAccess({ permission: ['barbers', 'branch_management'] })
    async findAll(@Query('branchId') branchId?: string) {
        return this.barbersService.findAllByBranch(branchId);
    }

    @Get(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async findOne(@Param('id') id: string) {
        return this.barbersService.findById(id);
    }

    @Patch(':id/avatar')
    @SuperAdminAccess({ permission: 'branch_management' })
    @UseInterceptors(FileInterceptor('file'))
    async uploadAvatar(
        @Param('id') id: string,
        @UploadedFile() file: Express.Multer.File,
    ) {
        if (!file) {
            throw new BadRequestException(getTranslation('ERROR.GENERIC.FILE_REQUIRED'));
        }

        const subPath = `barbers/${id}`;
        const { imageKey } = await this.usersService.uploadFile(file, subPath, {
            fileName: 'profile',
            compress: true,
        });

        return this.barbersService.update(id, { avatar: imageKey });
    }

    @Post(':id/gallery')
    @SuperAdminAccess({ permission: 'branch_management' })
    @UseInterceptors(FileInterceptor('file'))
    async uploadGalleryImage(
        @Param('id') id: string,
        @UploadedFile() file: Express.Multer.File,
    ) {
        if (!file) {
            throw new BadRequestException(getTranslation('ERROR.GENERIC.FILE_REQUIRED'));
        }

        const subPath = `barbers/${id}/gallery`;
        const { imageKey } = await this.usersService.uploadFile(file, subPath, {
            fileName: `photo-${Date.now()}`,
            compress: true,
        });

        const barber = await this.barbersService.findById(id);
        const gallery = [...(barber.gallery || []), imageKey];
        return this.barbersService.update(id, { gallery });
    }

    @Delete(':id/gallery')
    @SuperAdminAccess({ permission: 'branch_management' })
    async removeGalleryImage(@Param('id') id: string, @Body('imageKey') imageKey: string) {
        if (!imageKey) {
            throw new BadRequestException('imageKey is required');
        }

        const barber = await this.barbersService.findById(id);
        const gallery = (barber.gallery || []).filter((k: string) => k !== imageKey);
        return this.barbersService.update(id, { gallery });
    }

    @Patch(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async update(@Param('id') id: string, @Body() updateBarberDto: any) {
        return this.barbersService.update(id, updateBarberDto);
    }

    @Delete(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async remove(@Param('id') id: string) {
        return this.barbersService.delete(id);
    }

    @Post(':id/reset-password')
    @SuperAdminAccess({ permission: 'branch_management' })
    async resetPassword(@Param('id') id: string, @Body('password') password: string) {
        return this.barbersService.resetPassword(id, password);
    }

    @Get(':id/availability')
    @SuperAdminAccess({ permission: ['barbers', 'bookings', 'branch_management'] })
    async getAvailability(
        @Param('id') id: string,
        @Query('date') date?: string,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string
    ) {
        return this.barbersService.getAvailability(id, { date, startDate, endDate });
    }
}
