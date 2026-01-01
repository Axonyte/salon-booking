import { Controller, Post, Get, Body, UseGuards, Request, HttpCode, HttpStatus, Headers } from '@nestjs/common';
import { AuthService, UserType } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('customer/login')
    @HttpCode(HttpStatus.OK)
    async customerLogin(@Body() loginDto: { email: string; password: string }) {
        return this.authService.loginCustomer(loginDto);
    }

    @Post('barber/login')
    @HttpCode(HttpStatus.OK)
    async barberLogin(@Body() loginDto: { email: string; password: string }) {
        return this.authService.loginBarber(loginDto);
    }

    @Get('validate')
    async validate(@Headers('authorization') authorization: string) {
        const token = authorization?.replace('Bearer ', '');
        if (!token) {
            return { valid: false };
        }
        return this.authService.validateToken(token);
    }

    @UseGuards(JwtAuthGuard)
    @Get('customer/profile')
    async customerProfile(@Request() req: any) {
        if (req.user.userType !== UserType.CUSTOMER) {
            return { error: 'Not a customer' };
        }
        return this.authService.getCustomerProfile(req.user.sub);
    }

    @UseGuards(JwtAuthGuard)
    @Get('barber/profile')
    async barberProfile(@Request() req: any) {
        if (req.user.userType !== UserType.BARBER) {
            return { error: 'Not a barber' };
        }
        return this.authService.getBarberProfile(req.user.sub);
    }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    async getProfile(@Request() req: any) {
        if (req.user.userType === UserType.CUSTOMER) {
            return this.authService.getCustomerProfile(req.user.sub);
        } else if (req.user.userType === UserType.BARBER) {
            return this.authService.getBarberProfile(req.user.sub);
        }
        return { error: 'Unknown user type' };
    }
}
