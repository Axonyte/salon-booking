import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { UsersService } from '../../users/users.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';

@Controller('super-admin/users')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
@Auth([AdminRole.SUPER_ADMIN])
export class SuperAdminUsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get('super-admins')
    @SuperAdminAccess({ permission: 'super_admins' })
    async findAllSuperAdmins() {
        return this.usersService.findAllSuperAdmins();
    }

    @Post('super-admin')
    @SuperAdminAccess({ permission: 'super_admins' })
    async createSuperAdmin(@Body() createDto: any) {
        return this.usersService.create(createDto);
    }

    @Patch('super-admin/:id')
    @SuperAdminAccess({ permission: 'super_admins' })
    async updateSuperAdmin(@Param('id') id: string, @Body() updateDto: any) {
        return this.usersService.update(id, updateDto);
    }

    @Get('branch-admins')
    @SuperAdminAccess({ permission: 'admins' })
    async findAllBranchAdmins(@Query('branchId') branchId?: string) {
        const filter: any = { role: 'BRANCH_ADMIN' };
        if (branchId) filter.branchId = branchId;
        return this.usersService.findAll(filter);
    }

    @Post('branch-admin')
    @SuperAdminAccess({ permission: 'admins' })
    async createBranchAdmin(@Body() createDto: any) {
        return this.usersService.create(createDto);
    }

    @Patch('branch-admin/:id')
    @SuperAdminAccess({ permission: 'admins' })
    async updateBranchAdmin(@Param('id') id: string, @Body() updateDto: any) {
        return this.usersService.update(id, updateDto);
    }

    @Delete(':id')
    @SuperAdminAccess({ permission: 'admins' })
    async remove(@Param('id') id: string) {
        return this.usersService.delete(id);
    }

    @Get('permissions')
    @SuperAdminAccess({ permission: 'admins' })
    async getPermissions() {
        return this.usersService.getPermissions();
    }
}
