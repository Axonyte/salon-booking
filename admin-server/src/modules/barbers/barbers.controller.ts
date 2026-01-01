import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Req } from '@nestjs/common';
import { BarbersService } from './barbers.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../common/decorators/user-type.decorator';

@Controller('barbers')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
export class BarbersController {
    constructor(private readonly barbersService: BarbersService) { }

    @Post()
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async create(@Body() createBarberDto: any): Promise<any> {
        return this.barbersService.create(createBarberDto);
    }

    @Get()
    @SuperAdminAccess({ permission: 'barber_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findAll(
        @Query('branchId') branchId?: string,
        @Req() req?: any,
    ): Promise<any[]> {
        // If branch admin, use their branchId; otherwise use query param
        const effectiveBranchId = req?.user?.role === AdminRole.BRANCH_ADMIN
            ? req.user.branchId
            : branchId;
        return this.barbersService.findAllByBranch(effectiveBranchId);
    }

    @Get(':id')
    @SuperAdminAccess({ resource: 'barber', permission: 'barber_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findById(@Param('id') id: string): Promise<any> {
        return this.barbersService.findById(id);
    }

    @Patch(':id')
    @SuperAdminAccess({ resource: 'barber', permission: 'barber_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async update(
        @Param('id') id: string,
        @Body() updateBarberDto: any,
    ): Promise<any> {
        return this.barbersService.update(id, updateBarberDto);
    }

    @Delete(':id')
    @SuperAdminAccess({ resource: 'barber', permission: 'barber_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async delete(@Param('id') id: string): Promise<void> {
        await this.barbersService.delete(id);
    }

    @Post(':id/reset-password')
    @SuperAdminAccess({ resource: 'barber', permission: 'barber_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async resetPassword(
        @Param('id') id: string,
        @Body('password') password: string,
    ): Promise<any> {
        return this.barbersService.resetPassword(id, password);
    }
}
