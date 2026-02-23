import { Controller, Post, Get, Patch, Body, UseGuards, HttpCode, HttpStatus, Headers } from '@nestjs/common';
import { AuthService, UserType } from './auth.service';
import { JwtAuthGuard, UserTypeGuard } from './guards';
import { Public, UserTypes, CurrentUser } from './decorators';
import {
    CustomerLoginDto,
    CustomerRegisterDto,
    SetPasswordDto,
    ChangePasswordDto,
    BarberLoginDto,
    BarberRegisterDto
} from './dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Public()
    @Post('send-otp')
    @HttpCode(HttpStatus.OK)
    async sendOtp(@Body('email') email: string) {
        return this.authService.sendOtp(email);
    }

    @Public()
    @Post('verify-otp')
    @HttpCode(HttpStatus.OK)
    async verifyOtp(@Body('email') email: string, @Body('code') code: string) {
        return this.authService.verifyOtp(email, code);
    }

    // ============= CUSTOMER AUTH =============

    @Public()
    @Post('customer/register')
    @HttpCode(HttpStatus.CREATED)
    async customerRegister(@Body() registerDto: CustomerRegisterDto) {
        return this.authService.registerCustomer(registerDto);
    }

    @Public()
    @Post('customer/login')
    @HttpCode(HttpStatus.OK)
    async customerLogin(@Body() loginDto: CustomerLoginDto) {
        return this.authService.loginCustomer(loginDto);
    }

    @UseGuards(JwtAuthGuard, UserTypeGuard)
    @UserTypes(UserType.CUSTOMER)
    @Post('customer/set-password')
    @HttpCode(HttpStatus.OK)
    async setPassword(@CurrentUser() user: any, @Body() dto: SetPasswordDto) {
        return this.authService.setPassword(user.sub, dto.password);
    }

    @UseGuards(JwtAuthGuard, UserTypeGuard)
    @UserTypes(UserType.CUSTOMER)
    @Get('customer/profile')
    async customerProfile(@CurrentUser('sub') customerId: string) {
        return this.authService.getCustomerProfile(customerId);
    }

    @UseGuards(JwtAuthGuard, UserTypeGuard)
    @UserTypes(UserType.CUSTOMER)
    @Patch('customer/profile')
    @HttpCode(HttpStatus.OK)
    async updateCustomerProfile(@CurrentUser('sub') customerId: string, @Body() updateDto: any) {
        return this.authService.updateCustomerProfile(customerId, updateDto);
    }

    // ============= BARBER AUTH =============
    @Public()
    @Post('barber/register')
    @HttpCode(HttpStatus.CREATED)
    async barberRegister(@Body() registerDto: BarberRegisterDto) {
        return this.authService.registerBarber(registerDto);
    }

    @Public()
    @Post('barber/login')
    @HttpCode(HttpStatus.OK)
    async barberLogin(@Body() loginDto: BarberLoginDto) {
        return this.authService.loginBarber(loginDto);
    }

    @UseGuards(JwtAuthGuard, UserTypeGuard)
    @UserTypes(UserType.BARBER)
    @Get('barber/profile')
    async barberProfile(@CurrentUser('sub') barberId: string) {
        return this.authService.getBarberProfile(barberId);
    }

    @UseGuards(JwtAuthGuard, UserTypeGuard)
    @UserTypes(UserType.BARBER)
    @Patch('barber/profile')
    @HttpCode(HttpStatus.OK)
    async updateBarberProfile(@CurrentUser('sub') barberId: string, @Body() updateDto: any) {
        console.log(`[AuthController] updateBarberProfile for barberId: ${barberId}`, updateDto);
        return this.authService.updateBarberProfile(barberId, updateDto);
    }

    @UseGuards(JwtAuthGuard, UserTypeGuard)
    @UserTypes(UserType.BARBER)
    @Patch('barber/change-password')
    @HttpCode(HttpStatus.OK)
    async changeBarberPassword(@CurrentUser('sub') barberId: string, @Body() dto: ChangePasswordDto) {
        return this.authService.changeBarberPassword(barberId, dto);
    }

    // ============= COMMON =============
    @Public()
    @Get('validate')
    async validate(@Headers('authorization') authorization: string) {
        const token = authorization?.replace('Bearer ', '');
        if (!token) {
            return { valid: false };
        }
        return this.authService.validateToken(token);
    }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    async getProfile(@CurrentUser() user: any) {
        if (user.userType === UserType.CUSTOMER) {
            return this.authService.getCustomerProfile(user.sub);
        } else if (user.userType === UserType.BARBER) {
            return this.authService.getBarberProfile(user.sub);
        }
        return { error: 'Unknown user type' };
    }
}
