import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { ServicesService } from './services.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../common/decorators/user-type.decorator';
import { CreateServiceDto } from './dto/create-service.dto';

@Controller('services')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
export class ServicesController {
    constructor(private readonly servicesService: ServicesService) { }

    @Post()
    @Auth([AdminRole.SUPER_ADMIN])
    async create(@Body() createServiceDto: CreateServiceDto): Promise<any> {
        return this.servicesService.create(createServiceDto);
    }

    @Get()
    @SuperAdminAccess({ permission: 'service_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findAll(@Req() req: any): Promise<any[]> {
        const branchId = req.user.role === AdminRole.BRANCH_ADMIN ? req.user.branchId : null;
        return this.servicesService.findAllForBranch(branchId);
    }

    @Get('global')
    @SuperAdminAccess({ permission: 'service_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findGlobal(): Promise<any[]> {
        return this.servicesService.findAll({ isGlobal: true });
    }

    @Get(':id')
    @SuperAdminAccess({ resource: 'service', permission: 'service_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findById(@Param('id') id: string): Promise<any> {
        return this.servicesService.findById(id);
    }

    @Patch(':id')
    @SuperAdminAccess({ resource: 'service', permission: 'service_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async update(
        @Param('id') id: string,
        @Body() updateData: any,
    ): Promise<any> {
        return this.servicesService.updateService(id, updateData);
    }

    @Delete(':id')
    @SuperAdminAccess({ resource: 'service', permission: 'service_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async delete(@Param('id') id: string): Promise<void> {
        await this.servicesService.deleteService(id);
    }
}
