import { Controller, Post, Body, UseGuards, Put, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ReqUser } from '../../common/decorators/user.decorator';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from './schemas/user.schema';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post('branch-admin')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.SUPER_ADMIN)
    async createBranchAdmin(@Body() createUserDto: any) {
        return this.usersService.create({
            ...createUserDto,
            role: UserRole.BRANCH_ADMIN,
        });
    }

    // Optional: Super Admin might also want to create other Super Admins
    @Post('super-admin')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.SUPER_ADMIN)
    async createSuperAdmin(@Body() createUserDto: any) {
        return this.usersService.create({
            ...createUserDto,
            role: UserRole.SUPER_ADMIN,
        });
    }

    @Put('branch-admin/profile')
    @UseGuards(JwtAuthGuard)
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
}
