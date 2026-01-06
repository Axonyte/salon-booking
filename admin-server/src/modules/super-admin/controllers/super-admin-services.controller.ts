import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ServicesService } from '../../services/services.service';
import { CreateServiceDto } from '../../services/dto/create-service.dto';
import { UpdateServiceDto } from '../../services/dto/update-service.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';

@Controller('super-admin/services')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
@Auth([AdminRole.SUPER_ADMIN])
export class SuperAdminServicesController {
    constructor(private readonly servicesService: ServicesService) { }

    @Post()
    @SuperAdminAccess({ permission: 'branch_management' })
    async create(@Body() createServiceDto: any) {
        return this.servicesService.create(createServiceDto);
    }

    @Get()
    @SuperAdminAccess({ permission: 'branch_management' })
    async findAll(@Query('branchId') branchId?: string) {
        return this.servicesService.findAll(branchId ? { branchId } : {});
    }

    @Get(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async findOne(@Param('id') id: string) {
        return this.servicesService.findById(id);
    }

    @Patch(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async update(@Param('id') id: string, @Body() updateServiceDto: UpdateServiceDto) {
        return this.servicesService.update(id, updateServiceDto);
    }

    @Delete(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async remove(@Param('id') id: string) {
        return this.servicesService.delete(id);
    }
}
