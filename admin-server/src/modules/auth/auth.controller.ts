import { Controller, Post, Body, HttpCode, HttpStatus, Get, UseGuards, Param } from '@nestjs/common';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/schemas/user.schema';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ReqUser } from '../../common/decorators/user.decorator';
import { UserType, AdminRole, Auth } from '../../common/decorators/user-type.decorator';
import { BarbersService } from '../barbers/barbers.service';
import { CustomersService } from '../customers/customers.service';

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly usersService: UsersService,
        private readonly barbersService: BarbersService,
        private readonly customersService: CustomersService
    ) { }

    @Post('super-admin/login')
    @HttpCode(HttpStatus.OK)
    async superAdminLogin(@Body() loginDto: any) {
        return this.authService.login(loginDto, UserType.ADMIN, AdminRole.SUPER_ADMIN);
    }

    @Post('branch-admin/login')
    @HttpCode(HttpStatus.OK)
    async branchAdminLogin(@Body() loginDto: any) {
        return this.authService.login(loginDto, UserType.ADMIN, AdminRole.BRANCH_ADMIN);
    }

    @Post('barber/login')
    @HttpCode(HttpStatus.OK)
    async barberLogin(@Body() loginDto: any) {
        return this.authService.login(loginDto, UserType.BARBER);
    }

    @Post('customer/login')
    @HttpCode(HttpStatus.OK)
    async customerLogin(@Body() loginDto: any) {
        return this.authService.login(loginDto, UserType.CUSTOMER);
    }

    @Post('generate-branch-access/:branchId')
    @UseGuards(JwtAuthGuard, UserTypeGuard)
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN] }])
    @HttpCode(HttpStatus.OK)
    async generateBranchAccess(@Param('branchId') branchId: string, @ReqUser() user: any) {
        return this.authService.generateBranchAccessToken(branchId, user.userId);
    }

    @Post('branch-admin/token-login')
    @HttpCode(HttpStatus.OK)
    async tokenLogin(@Body('token') token: string) {
        return this.authService.loginWithBranchToken(token);
    }


    @Get('verify-secret/:token')
    @HttpCode(HttpStatus.OK)
    async verifySecret(@Param('token') token: string) {
        return this.authService.verifySecret(token);
    }


    @Get('validate')
    @UseGuards(JwtAuthGuard, UserTypeGuard)
    @Auth([{ type: UserType.BARBER }, { type: UserType.CUSTOMER }, { type: UserType.ADMIN }])
    async validateToken(@ReqUser() user: any) {
        // Lightweight endpoint - if we reach here, token is valid
        return { valid: true, user };
    }

    @Get('profile')
    @UseGuards(JwtAuthGuard, UserTypeGuard)
    @Auth([{ type: UserType.BARBER }, { type: UserType.CUSTOMER }, { type: UserType.ADMIN }])
    async getProfile(@ReqUser() user: any) {
        // Fetch fresh profile based on UserType from token
        switch (user.userType) {
            case UserType.ADMIN:
                return this.usersService.findById(user.userId);
            case UserType.BARBER:
                return this.barbersService.findById(user.userId);
            case UserType.CUSTOMER:
                return this.customersService.findById(user.userId);
            default:
                return null;
        }
    }
}
