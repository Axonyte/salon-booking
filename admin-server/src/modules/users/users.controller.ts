import { Controller, Post, Body, UseGuards, Put, UseInterceptors, UploadedFile, Get, Patch, Param, Delete } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ReqUser } from '../../common/decorators/user.decorator';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { UserType, AdminRole, Auth } from '../../common/decorators/user-type.decorator';
import { UserRole, User } from './schemas/user.schema';
import { CreateBranchAdminDto } from './dto/create-branch-admin.dto';
import { UpdateBranchAdminDto } from './dto/update-branch-admin.dto';
import { UpdateProfileDto, ChangePasswordDto } from './dto/update-profile.dto';

@Controller('users')
@UseGuards(JwtAuthGuard, UserTypeGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post('branch-admin')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN] }])
    async createBranchAdmin(@Body() createDto: CreateBranchAdminDto): Promise<User> {
        return this.usersService.create({
            ...createDto,
            role: UserRole.BRANCH_ADMIN,
        });
    }

    @Get('branch-admins')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN] }])
    async findAllBranchAdmins(): Promise<User[]> {
        return this.usersService.findAllBranchAdmins();
    }

    @Patch('branch-admin/:id')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN] }])
    async updateBranchAdmin(
        @Param('id') id: string,
        @Body() updateDto: UpdateBranchAdminDto,
    ): Promise<User | null> {
        return this.usersService.update(id, updateDto);
    }

    @Post('super-admin')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN] }])
    async createSuperAdmin(@Body() createDto: CreateBranchAdminDto): Promise<User> {
        return this.usersService.create({
            ...createDto,
            role: UserRole.SUPER_ADMIN,
        });
    }

    @Put('branch-admin/profile')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.BRANCH_ADMIN] }])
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
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN] }])
    async updateProfile(
        @ReqUser() user: any,
        @Body() updateDto: UpdateProfileDto,
    ): Promise<User | null> {
        return this.usersService.update(user.userId, updateDto);
    }

    @Post('change-password')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN] }])
    async changePassword(
        @ReqUser() user: any,
        @Body() changePasswordDto: ChangePasswordDto,
    ): Promise<{ message: string }> {
        await this.usersService.changePassword(user.userId, changePasswordDto);
        return { message: 'Password changed successfully' };
    }
}
