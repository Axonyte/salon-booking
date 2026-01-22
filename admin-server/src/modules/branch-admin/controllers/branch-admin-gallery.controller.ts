import { Controller, Get, Post, Delete, Param, Body, UseGuards, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { GalleryService } from '../../gallery/gallery.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { ReqUser } from '../../../common/decorators/user.decorator';
import { getTranslation } from '../../../common/utils/translation.util';


@Controller('branch-admin/gallery')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@Auth([AdminRole.BRANCH_ADMIN])
export class BranchAdminGalleryController {
    constructor(private readonly galleryService: GalleryService) { }

    @Get()
    async getGallery(@ReqUser() user: any) {
        return this.galleryService.findAll({ branchId: user.branchId });
    }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    async uploadPhoto(
        @ReqUser() user: any,
        @UploadedFile() file: Express.Multer.File,
        @Body() body: any,
    ) {
        if (!file) {
            throw new BadRequestException(getTranslation('ERROR.GENERIC.FILE_REQUIRED'));
        }

        return this.galleryService.uploadPhoto({
            branchId: user.branchId,
            order: body.order || 0,
        }, file);
    }

    @Delete(':id')
    async deletePhoto(@ReqUser() user: any, @Param('id') id: string) {
        // We should really verify that the photo belongs to the branch here
        // but for now relying on the salon-service to handle or simple proxy
        return this.galleryService.delete(id);
    }
}
