import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ServicesService } from '../../services/services.service';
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
    @SuperAdminAccess({ permission: 'services' })
    async create(@Body() createServiceDto: any) {
        return this.servicesService.create(createServiceDto);
    }

    @Get()
    @SuperAdminAccess({ permission: 'services' })
    async findAll() {
        return this.servicesService.findAll();
    }

    @Get(':id')
    @SuperAdminAccess({ permission: 'service_view' })
    async findOne(@Param('id') id: string) {
        return this.servicesService.findById(id);
    }

    @Patch(':id')
    @SuperAdminAccess({ permission: 'services' })
    async update(@Param('id') id: string, @Body() updateServiceDto: any) {
        return this.servicesService.update(id, updateServiceDto);
    }

    @Delete(':id')
    @SuperAdminAccess({ permission: 'service_management' })
    async remove(@Param('id') id: string) {
        return this.servicesService.delete(id);
    }
}
