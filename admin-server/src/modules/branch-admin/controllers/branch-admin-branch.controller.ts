import { Controller, Get, Post, Patch, Body, UseGuards, HttpCode, HttpStatus, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { BranchesService } from '../../branches/branches.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { ReqUser } from '../../../common/decorators/user.decorator';

@Controller('branch-admin/branch')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@Auth([AdminRole.BRANCH_ADMIN])
export class BranchAdminBranchController {
    constructor(private readonly branchesService: BranchesService) { }

    @Get()
    @HttpCode(HttpStatus.OK)
    async getMyBranch(@ReqUser() user: any) {
        return this.branchesService.findById(user.branchId);
    }

    @Post('cover-image')
    @HttpCode(HttpStatus.OK)
    @UseInterceptors(FileInterceptor('file'))
    async uploadCoverImage(@ReqUser() user: any, @UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('File is required');
        }
        return this.branchesService.uploadCoverImage(user.branchId, file);
    }

    @Patch()
    @HttpCode(HttpStatus.OK)
    async updateMyBranch(@ReqUser() user: any, @Body() updateDto: any) {
        return this.branchesService.update(user.branchId, updateDto);
    }

    @Patch('operational')
    @HttpCode(HttpStatus.OK)
    async updateOperational(@ReqUser() user: any, @Body() updateDto: any) {
        // You might want a specific service method for this if salon-service has a dedicated endpoint
        // For now, assuming update branch handles it
        return this.branchesService.update(user.branchId, updateDto);
    }
}
