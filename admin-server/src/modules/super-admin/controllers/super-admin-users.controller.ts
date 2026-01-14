import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { UsersService } from '../../users/users.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { CreateSuperAdminDto } from '../../users/dto/create-super-admin.dto';
import { UpdateSuperAdminDto } from '../../users/dto/update-super-admin.dto';
import { CreateBranchAdminDto } from '../../users/dto/create-branch-admin.dto';
import { UpdateBranchAdminDto } from '../../users/dto/update-branch-admin.dto';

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
    async createSuperAdmin(@Body() createDto: CreateSuperAdminDto) {
        return this.usersService.create({ ...createDto, role: 'SUPER_ADMIN' });
    }

    @Patch('super-admin/:id')
    @SuperAdminAccess({ permission: 'super_admins' })
    async updateSuperAdmin(@Param('id') id: string, @Body() updateDto: UpdateSuperAdminDto) {
        return this.usersService.update(id, updateDto);
    }

    @Get('branch-admins')
    @SuperAdminAccess({ permission: ['branch_admins', 'branch_management', 'branches'] })
    async findAllBranchAdmins(@Query('branchId') branchId?: string) {
        const filter: any = { role: 'BRANCH_ADMIN' };
        if (branchId) filter.branchId = branchId;
        return this.usersService.findAll(filter);
    }

    @Post('branch-admin')
    @SuperAdminAccess({ permission: ['branch_admins', 'branch_management', 'branches'] })
    async createBranchAdmin(@Body() createDto: CreateBranchAdminDto) {
        return this.usersService.create({
            ...createDto,
            role: 'BRANCH_ADMIN',
            permissions: []
        });
    }

    @Patch('branch-admin/:id')
    @SuperAdminAccess({ permission: ['branch_admins', 'branch_management', 'branches'] })
    async updateBranchAdmin(@Param('id') id: string, @Body() updateDto: UpdateBranchAdminDto) {
        return this.usersService.update(id, updateDto);
    }

    @Delete(':id')
    @SuperAdminAccess({ permission: ['branch_admins', 'branch_management', 'branches'] })
    async remove(@Param('id') id: string) {
        return this.usersService.delete(id);
    }

    @Get('permissions')
    @SuperAdminAccess({ permission: 'super_admins' })
    async getPermissions() {
        return this.usersService.getPermissions();
    }
}
