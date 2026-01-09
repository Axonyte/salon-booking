import { Controller, Post, Get, Body, UseGuards, Request, HttpCode, HttpStatus, Headers } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService, UserType } from './auth.service';
import { JwtAuthGuard, UserTypeGuard } from './guards';
import { Public, UserTypes, CurrentUser } from './decorators';
import {
    CustomerLoginDto,
    CustomerRegisterDto,
    GoogleAuthDto,
    AppleAuthDto,
    SetPasswordDto,
    BarberLoginDto
} from './dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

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

    @Public()
    @Post('customer/google')
    @UseGuards(AuthGuard('google-token'))
    @HttpCode(HttpStatus.OK)
    async googleAuth(@Request() req: any) {
        // User data comes from GoogleTokenStrategy.validate()
        return this.authService.googleAuth(req.user);
    }

    @Public()
    @Post('customer/apple')
    @UseGuards(AuthGuard('apple-token'))
    @HttpCode(HttpStatus.OK)
    async appleAuth(@Request() req: any) {
        // User data comes from AppleTokenStrategy.validate()
        return this.authService.appleAuth(req.user);
    }

    @UseGuards(JwtAuthGuard, UserTypeGuard)
    @UserTypes(UserType.CUSTOMER)
    @Post('customer/link/google')
    @UseGuards(AuthGuard('google-token'))
    @HttpCode(HttpStatus.OK)
    async linkGoogle(@CurrentUser() user: any, @Request() req: any) {
        return this.authService.linkGoogle(user.sub, req.user);
    }

    @UseGuards(JwtAuthGuard, UserTypeGuard)
    @UserTypes(UserType.CUSTOMER)
    @Post('customer/link/apple')
    @UseGuards(AuthGuard('apple-token'))
    @HttpCode(HttpStatus.OK)
    async linkApple(@CurrentUser() user: any, @Request() req: any) {
        return this.authService.linkApple(user.sub, req.user);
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

    // ============= BARBER AUTH =============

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
