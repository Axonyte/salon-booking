import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { PackagesService } from '../../packages/packages.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { CreatePackageDto } from '../../packages/dto/create-package.dto';
import { UpdatePackageDto } from '../../packages/dto/update-package.dto';

@Controller('super-admin/packages')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
@Auth([AdminRole.SUPER_ADMIN])
export class SuperAdminPackagesController {
    constructor(private readonly packagesService: PackagesService) { }

    @Post()
    @SuperAdminAccess({ permission: 'branch_management' })
    async create(@Body() createPackageDto: CreatePackageDto) {
        return this.packagesService.create({
            ...createPackageDto,
            isGlobal: createPackageDto.isGlobal ?? true,
        });
    }

    @Get()
    @SuperAdminAccess({ permission: 'branch_management' })
    async findAll(@Query('branchId') branchId?: string) {
        return this.packagesService.findAll({ branchId });
    }

    @Get(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async findOne(@Param('id') id: string) {
        return this.packagesService.findById(id);
    }

    @Patch(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async update(@Param('id') id: string, @Body() updatePackageDto: UpdatePackageDto) {
        return this.packagesService.updatePackage(id, updatePackageDto);
    }

    @Delete(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async remove(@Param('id') id: string) {
        return this.packagesService.deletePackage(id);
    }
}

