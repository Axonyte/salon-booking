import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { PackagesService } from '../../packages/packages.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';

@Controller('super-admin/packages')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
@Auth([AdminRole.SUPER_ADMIN])
export class SuperAdminPackagesController {
    constructor(private readonly packagesService: PackagesService) { }

    @Post()
    @SuperAdminAccess({ permission: 'packages' })
    async create(@Body() createPackageDto: any) {
        return this.packagesService.create(createPackageDto);
    }

    @Get()
    @SuperAdminAccess({ permission: 'packages' })
    async findAll(@Query('branchId') branchId?: string) {
        return this.packagesService.findAll({ branchId });
    }

    @Get(':id')
    @SuperAdminAccess({ permission: 'package_view' })
    async findOne(@Param('id') id: string) {
        return this.packagesService.findById(id);
    }

    @Patch(':id')
    @SuperAdminAccess({ permission: 'packages' })
    async update(@Param('id') id: string, @Body() updatePackageDto: any) {
        return this.packagesService.updatePackage(id, updatePackageDto);
    }

    @Delete(':id')
    @SuperAdminAccess({ permission: 'package_management' })
    async remove(@Param('id') id: string) {
        return this.packagesService.deletePackage(id);
    }
}
