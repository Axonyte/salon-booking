import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, ForbiddenException } from '@nestjs/common';
import { ServicesService } from './services.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { UserType, AdminRole, Auth } from '../../common/decorators/user-type.decorator';
import { UserRole } from '../users/schemas/user.schema';
import { ReqUser } from '../../common/decorators/user.decorator';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { Service } from './schemas/service.schema';

@Controller('services')
@UseGuards(JwtAuthGuard, UserTypeGuard)
export class ServicesController {
    constructor(private readonly servicesService: ServicesService) { }

    @Post()
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN] }])
    async create(@ReqUser() user: any, @Body() createServiceDto: CreateServiceDto): Promise<Service> {
        const serviceData = { ...createServiceDto };

        if (user.role === UserRole.SUPER_ADMIN) {
            serviceData.isGlobal = true;
            serviceData.branchId = undefined;
        } else {
            if (!user.branchId) {
                throw new ForbiddenException('Branch Admin must have a branch assigned');
            }
            serviceData.isGlobal = false;
            serviceData.branchId = user.branchId;
        }

        return this.servicesService.create(serviceData);
    }

    @Get()
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN] }])
    async findAll(@ReqUser() user: any): Promise<Service[]> {
        if (user.role === UserRole.SUPER_ADMIN) {
            // Super Admin might want to see all or just globals, 
            // but for now let's return all if it's super admin
            return this.servicesService.findAllForBranch(null);
        }

        return this.servicesService.findAllForBranch(user.branchId);
    }

    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Service> {
        return this.servicesService.findById(id);
    }

    @Put(':id')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN] }])
    async update(
        @ReqUser() user: any,
        @Param('id') id: string,
        @Body() updateServiceDto: UpdateServiceDto,
    ): Promise<Service> {
        const service = await this.servicesService.findById(id);

        // Restriction: Branch Admin can only update their own services, not globals
        if (user.role === UserRole.BRANCH_ADMIN) {
            if (service.isGlobal || service.branchId !== user.branchId) {
                throw new ForbiddenException('You can only update your own branch services');
            }
        }

        return this.servicesService.update(id, updateServiceDto);
    }

    @Delete(':id')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN] }])
    async remove(@ReqUser() user: any, @Param('id') id: string) {
        const service = await this.servicesService.findById(id);

        if (user.role === UserRole.BRANCH_ADMIN) {
            if (service.isGlobal || service.branchId !== user.branchId) {
                throw new ForbiddenException('You can only delete your own branch services');
            }
        }

        return this.servicesService.delete(id);
    }
}
