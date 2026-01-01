import { Controller, Post, Body, UseGuards, Put, UseInterceptors, UploadedFile, Get, Patch, Param, Delete } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ReqUser } from '../../common/decorators/user.decorator';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { AdminRole, Auth, AdminPermission } from '../../common/decorators/user-type.decorator';
import { CreateBranchAdminDto } from './dto/create-branch-admin.dto';
import { UpdateBranchAdminDto } from './dto/update-branch-admin.dto';
import { UpdateProfileDto, ChangePasswordDto } from './dto/update-profile.dto';
import { SuperAdminAccess } from '../../common/decorators/super-admin-access.decorator';
import { SuperAdminAccessGuard } from '../../common/guards/super-admin-access.guard';

@Controller('users')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    // Super Admins Management
    @Get('super-admins')
    @SuperAdminAccess({ permission: 'admin_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async findAllSuperAdmins(): Promise<any[]> {
        return this.usersService.findAllSuperAdmins();
    }

    @Post('super-admin')
    @SuperAdminAccess({ permission: 'admin_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async createSuperAdmin(@Body() createDto: { name: string; email: string; password: string; permissions?: string[] }): Promise<any> {
        return this.usersService.create({
            ...createDto,
            role: AdminRole.SUPER_ADMIN,
            permissions: createDto.permissions || Object.values(AdminPermission), // Full access by default
        });
    }

    @Patch('super-admin/:id')
    @SuperAdminAccess({ permission: 'admin_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async updateSuperAdmin(
        @Param('id') id: string,
        @Body() updateDto: { name?: string; email?: string; permissions?: string[]; isActive?: boolean },
    ): Promise<any | null> {
        return this.usersService.update(id, updateDto);
    }

    @Delete('super-admin/:id')
    @SuperAdminAccess({ permission: 'admin_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async deleteSuperAdmin(@Param('id') id: string, @ReqUser() user: any): Promise<{ message: string }> {
        // Prevent self-deletion
        if (id === user.userId) {
            throw new Error('Cannot delete yourself');
        }
        await this.usersService.delete(id);
        return { message: 'Super admin deleted successfully' };
    }

    @Get('permissions')
    @SuperAdminAccess({ permission: 'admin_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    getAvailablePermissions() {
        return {
            permissions: [
                { key: AdminPermission.BRANCH_MANAGEMENT, label: 'Branch Management', description: 'Create, edit, delete branches' },
                { key: AdminPermission.SERVICE_MANAGEMENT, label: 'Service Management', description: 'Manage global services' },
                { key: AdminPermission.ADMIN_MANAGEMENT, label: 'Admin Management', description: 'Manage super admins and branch admins' },
                { key: AdminPermission.BOOKING_VIEW, label: 'View Bookings', description: 'View all bookings across branches' },
                { key: AdminPermission.REPORTS_VIEW, label: 'View Reports', description: 'Access analytics and reports' },
                { key: AdminPermission.SETTINGS, label: 'Settings', description: 'Manage system settings' },
            ]
        };
    }

    // Branch Admins Management
    @Post('branch-admin')
    @SuperAdminAccess({ permission: 'admin_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async createBranchAdmin(@Body() createDto: CreateBranchAdminDto): Promise<any> {
        return this.usersService.create({
            ...createDto,
            role: AdminRole.BRANCH_ADMIN,
        });
    }

    @Get('branch-admins')
    @SuperAdminAccess({ permission: 'admin_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async findAllBranchAdmins(): Promise<any[]> {
        return this.usersService.findAllBranchAdmins();
    }

    @Patch('branch-admin/:id')
    @SuperAdminAccess({ permission: 'admin_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async updateBranchAdmin(
        @Param('id') id: string,
        @Body() updateDto: UpdateBranchAdminDto,
    ): Promise<any | null> {
        return this.usersService.update(id, updateDto);
    }

    @Put('branch-admin/profile')
    @Auth([AdminRole.BRANCH_ADMIN])
    @UseInterceptors(FileInterceptor('avatar'))
    async updateBranchAdminProfile(
        @ReqUser() user: any,
        @Body() body: { name?: string },
        @UploadedFile() file: any,
    ) {
        const updateData: any = {};
        if (body.name) updateData.name = body.name;
        // Photo handling logic would go here
        return this.usersService.update(user.userId, updateData);
    }

    @Put('profile')
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async updateProfile(
        @ReqUser() user: any,
        @Body() updateDto: UpdateProfileDto,
    ): Promise<any | null> {
        return this.usersService.update(user.userId, updateDto);
    }

    @Post('change-password')
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async changePassword(
        @ReqUser() user: any,
        @Body() changePasswordDto: ChangePasswordDto,
    ): Promise<{ message: string }> {
        await this.usersService.changePassword(user.userId, changePasswordDto);
        return { message: 'Password changed successfully' };
    }
}
