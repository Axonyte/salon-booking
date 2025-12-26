import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserRole } from '../users/schemas/user.schema';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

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
}
