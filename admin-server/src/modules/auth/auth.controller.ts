import { Controller, Post, Body, HttpCode, HttpStatus, Get, UseGuards } from '@nestjs/common';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ReqUser } from '../../common/decorators/user.decorator';
import { AdminRole, Auth } from '../../common/decorators/user-type.decorator';

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly usersService: UsersService,
    ) { }

    @Post('super-admin/login')
    @HttpCode(HttpStatus.OK)
    async superAdminLogin(@Body() loginDto: any) {
        return this.authService.login(loginDto, AdminRole.SUPER_ADMIN);
    }

    @Post('branch-admin/login')
    @HttpCode(HttpStatus.OK)
    async branchAdminLogin(@Body() loginDto: any) {
        return this.authService.login(loginDto, AdminRole.BRANCH_ADMIN);
    }



    @Get('super-admin/profile')
    @UseGuards(JwtAuthGuard, UserTypeGuard)
    @Auth([AdminRole.SUPER_ADMIN])
    async getSuperAdminProfile(@ReqUser() user: any) {
        return this.usersService.findById(user.userId);
    }



    @Get('branch-admin/profile')
    @UseGuards(JwtAuthGuard, UserTypeGuard)
    @Auth([AdminRole.BRANCH_ADMIN])
    async getBranchAdminProfile(@ReqUser() user: any) {
        return this.usersService.findById(user.userId);
    }

    @Get('super-admin/validate')
    @UseGuards(JwtAuthGuard)
    async validate(@ReqUser() user: any) {
        return this.authService.validateToken(user);
    }

    @Get('branch-admin/validate')
    @UseGuards(JwtAuthGuard)
    async branchAdminValidate(@ReqUser() user: any) {
        return this.authService.validateToken(user);
    }
}
