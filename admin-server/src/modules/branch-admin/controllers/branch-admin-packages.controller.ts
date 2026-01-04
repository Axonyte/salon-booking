import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { PackagesService } from '../../packages/packages.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { ReqUser } from '../../../common/decorators/user.decorator';

@Controller('branch-admin/packages')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@Auth([AdminRole.BRANCH_ADMIN])
export class BranchAdminPackagesController {
    constructor(private readonly packagesService: PackagesService) { }

    @Get()
    @HttpCode(HttpStatus.OK)
    async findAll(@ReqUser() user: any) {
        return this.packagesService.findAllForBranch(user.branchId);
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    async findOne(@Param('id') id: string, @ReqUser() user: any) {
        const pkg = await this.packagesService.findById(id);
        const pkgBranchId = pkg.branchId?.id || pkg.branchId;
        if (pkg && pkgBranchId && pkgBranchId !== user.branchId) {
            return null;
        }
        return pkg;
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() createDto: any, @ReqUser() user: any) {
        return this.packagesService.create({ ...createDto, branchId: user.branchId });
    }

    @Put(':id')
    @HttpCode(HttpStatus.OK)
    async update(@Param('id') id: string, @Body() updateDto: any, @ReqUser() user: any) {
        const pkg = await this.packagesService.findById(id);
        const pkgBranchId = pkg.branchId?.id || pkg.branchId;
        if (!pkg || (pkgBranchId && pkgBranchId !== user.branchId)) {
            throw new Error('Package not found in your branch');
        }
        return this.packagesService.updatePackage(id, { ...updateDto, branchId: user.branchId });
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id') id: string, @ReqUser() user: any) {
        const pkg = await this.packagesService.findById(id);
        const pkgBranchId = pkg.branchId?.id || pkg.branchId;
        if (!pkg || (pkgBranchId && pkgBranchId !== user.branchId)) {
            throw new Error('Package not found in your branch');
        }
        return this.packagesService.deletePackage(id);
    }
}
