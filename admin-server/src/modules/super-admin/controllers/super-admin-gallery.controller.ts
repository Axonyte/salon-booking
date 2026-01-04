import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, Query, UseGuards } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { GalleryService } from '../../gallery/gallery.service';
import { SuperAdminAccess } from '../../../common/decorators/super-admin-access.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../../common/guards/super-admin-access.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';

@Controller('super-admin/gallery')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
@Auth([AdminRole.SUPER_ADMIN])
export class SuperAdminGalleryController {
    constructor(private readonly galleryService: GalleryService) { }

    @Post()
    @SuperAdminAccess({ permission: 'branch_management' })
    @UseInterceptors(FileInterceptor('file'))
    async create(@Body() createDto: any, @UploadedFile() file: Express.Multer.File) {
        return this.galleryService.uploadPhoto(createDto, file);
    }

    @Get()
    @SuperAdminAccess({ permission: 'branch_management' })
    findAll(@Query('branchId') branchId?: string) {
        return this.galleryService.findAll({ branchId });
    }

    @Get(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    findOne(@Param('id') id: string) {
        return this.galleryService.findById(id);
    }



    @Patch(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    update(@Param('id') id: string, @Body() updateDto: any) {
        return this.galleryService.update(id, updateDto);
    }

    @Delete(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    remove(@Param('id') id: string) {
        return this.galleryService.delete(id);
    }
}
