import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ServicesService } from '../../services/services.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { ReqUser } from '../../../common/decorators/user.decorator';

@Controller('branch-admin/services')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@Auth([AdminRole.BRANCH_ADMIN])
export class BranchAdminServicesController {
    constructor(private readonly servicesService: ServicesService) { }

    @Get()
    @HttpCode(HttpStatus.OK)
    async findAll(@ReqUser() user: any) {
        return this.servicesService.findAllForBranch(user.branchId);
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    async findOne(@Param('id') id: string, @ReqUser() user: any) {
        const service = await this.servicesService.findById(id);
        const serviceBranchId = service.branchId?.id || service.branchId;
        if (service && serviceBranchId && serviceBranchId !== user.branchId) {
            return null;
        }
        return service;
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() createDto: any, @ReqUser() user: any) {
        return this.servicesService.create({ ...createDto, branchId: user.branchId });
    }

    @Put(':id')
    @HttpCode(HttpStatus.OK)
    async update(@Param('id') id: string, @Body() updateDto: any, @ReqUser() user: any) {
        const service = await this.servicesService.findById(id);
        const serviceBranchId = service.branchId?.id || service.branchId;
        if (!service || (serviceBranchId && serviceBranchId !== user.branchId)) {
            throw new Error('Service not found in your branch');
        }
        return this.servicesService.updateService(id, { ...updateDto, branchId: user.branchId });
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id') id: string, @ReqUser() user: any) {
        const service = await this.servicesService.findById(id);
        const serviceBranchId = service.branchId?.id || service.branchId;
        if (!service || (serviceBranchId && serviceBranchId !== user.branchId)) {
            throw new Error('Service not found in your branch');
        }
        return this.servicesService.deleteService(id);
    }
}
