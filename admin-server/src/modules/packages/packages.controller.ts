import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { PackagesService } from './packages.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../common/decorators/user-type.decorator';
import { CreatePackageDto } from './dto/create-package.dto';

@Controller('packages')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
export class PackagesController {
    constructor(private readonly packagesService: PackagesService) { }

    @Post()
    @Auth([AdminRole.SUPER_ADMIN])
    async create(@Body() createPackageDto: CreatePackageDto): Promise<any> {
        return this.packagesService.create(createPackageDto);
    }

    @Get()
    @SuperAdminAccess({ permission: 'service_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findAll(@Req() req: any): Promise<any[]> {
        const branchId = req.user.role === AdminRole.BRANCH_ADMIN ? req.user.branchId : null;
        return this.packagesService.findAllForBranch(branchId);
    }

    @Get('global')
    @SuperAdminAccess({ permission: 'service_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findGlobal(): Promise<any[]> {
        return this.packagesService.findAll({ isGlobal: true });
    }

    @Get(':id')
    @SuperAdminAccess({ resource: 'package', permission: 'service_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findById(@Param('id') id: string): Promise<any> {
        return this.packagesService.findById(id);
    }

    @Patch(':id')
    @SuperAdminAccess({ resource: 'package', permission: 'service_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async update(
        @Param('id') id: string,
        @Body() updateData: any,
    ): Promise<any> {
        return this.packagesService.updatePackage(id, updateData);
    }

    @Delete(':id')
    @SuperAdminAccess({ resource: 'package', permission: 'service_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async delete(@Param('id') id: string): Promise<void> {
        await this.packagesService.deletePackage(id);
    }
}
