import { Controller, Post, Body, HttpCode, HttpStatus, Get, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/schemas/user.schema';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ReqUser } from '../../common/decorators/user.decorator';

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly usersService: UsersService
    ) { }

    @Post('super-admin/login')
    @HttpCode(HttpStatus.OK)
    async superAdminLogin(@Body() loginDto: any) {
        return this.authService.login(loginDto, UserRole.SUPER_ADMIN);
    }

    @Post('branch-admin/login')
    @HttpCode(HttpStatus.OK)
    async branchAdminLogin(@Body() loginDto: any) {
        return this.authService.login(loginDto, UserRole.BRANCH_ADMIN);
    }

    @Get('validate')
    @UseGuards(JwtAuthGuard)
    async validateToken() {
        // Lightweight endpoint - if we reach here, token is valid
        return { valid: true };
    }

    @Get('profile')
    @UseGuards(JwtAuthGuard)
    async getProfile(@ReqUser() user: any) {
        return this.usersService.findById(user.userId);
    }
}
