import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { BarbersService } from '../../barbers/barbers.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';

@Controller('super-admin/barbers')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
@Auth([AdminRole.SUPER_ADMIN])
export class SuperAdminBarbersController {
    constructor(private readonly barbersService: BarbersService) { }

    @Post()
    @SuperAdminAccess({ permission: 'branch_management' })
    async create(@Body() createBarberDto: any) {
        return this.barbersService.create(createBarberDto);
    }

    @Get()
    @SuperAdminAccess({ permission: ['barbers', 'branch_management'] })
    async findAll(@Query('branchId') branchId?: string) {
        return this.barbersService.findAllByBranch(branchId);
    }

    @Get(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async findOne(@Param('id') id: string) {
        return this.barbersService.findById(id);
    }

    @Patch(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async update(@Param('id') id: string, @Body() updateBarberDto: any) {
        return this.barbersService.update(id, updateBarberDto);
    }

    @Delete(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async remove(@Param('id') id: string) {
        return this.barbersService.delete(id);
    }

    @Post(':id/reset-password')
    @SuperAdminAccess({ permission: 'branch_management' })
    async resetPassword(@Param('id') id: string, @Body('password') password: string) {
        return this.barbersService.resetPassword(id, password);
    }

    @Get(':id/availability')
    @SuperAdminAccess({ permission: ['barbers', 'bookings', 'branch_management'] })
    async getAvailability(
        @Param('id') id: string,
        @Query('date') date?: string,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string
    ) {
        return this.barbersService.getAvailability(id, { date, startDate, endDate });
    }
}
