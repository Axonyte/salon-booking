import { Controller, Post, Body, UseGuards, Put, UseInterceptors, UploadedFile, Get, Patch, Param, Delete } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ReqUser } from '../../common/decorators/user.decorator';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole, User } from './schemas/user.schema';
import { CreateBranchAdminDto } from './dto/create-branch-admin.dto';
import { UpdateBranchAdminDto } from './dto/update-branch-admin.dto';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post('branch-admin')
    @Roles(UserRole.SUPER_ADMIN)
    async createBranchAdmin(@Body() createDto: CreateBranchAdminDto): Promise<User> {
        return this.usersService.create({
            ...createDto,
            role: UserRole.BRANCH_ADMIN,
        });
    }

    @Get('branch-admins')
    @Roles(UserRole.SUPER_ADMIN)
    async findAllBranchAdmins(): Promise<User[]> {
        return this.usersService.findAllBranchAdmins();
    }

    @Patch('branch-admin/:id')
    @Roles(UserRole.SUPER_ADMIN)
    async updateBranchAdmin(
        @Param('id') id: string,
        @Body() updateDto: UpdateBranchAdminDto,
    ): Promise<User | null> {
        return this.usersService.update(id, updateDto);
    }

    @Post('super-admin')
    @Roles(UserRole.SUPER_ADMIN)
    async createSuperAdmin(@Body() createDto: CreateBranchAdminDto): Promise<User> {
        return this.usersService.create({
            ...createDto,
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
