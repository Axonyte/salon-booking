import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';
import * as bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';
import { BaseProxyService } from '../../common/services/base-proxy.service';
import { ChangePasswordDto } from './dto';

export enum UserType {
    CUSTOMER = 'CUSTOMER',
    BARBER = 'BARBER',
}

export interface AuthProvider {
    provider: 'local' | 'google' | 'apple';
    providerId?: string;
    email?: string;
}

@Injectable()
export class AuthService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
        private readonly jwtService: JwtService,
    ) {
        super(httpService, configService, '');
    }

    // ============= CUSTOMER AUTH =============

    async registerCustomer(registerDto: { email: string; password: string; name: string; phone?: string }) {
        try {
            // Check if customer exists
            const existing = await this.findCustomerByEmail(registerDto.email);
            if (existing) {
                throw new BadRequestException('Email already registered');
            }

            // Create customer with local auth provider
            const customerData = {
                name: registerDto.name,
                email: registerDto.email,
                password: registerDto.password,
                phone: registerDto.phone,
                isActive: true,
                isVerified: false,
                authProviders: [{ provider: 'local' }],
            };

            const response = await lastValueFrom(
                this.httpService.post(`${this.baseUrl}/customers`, customerData)
            ).catch(err => {
                console.error('Registration failed in salon-service:', err.response?.data || err.message);
                throw err;
            });
            const customer = response.data;

            return this.generateCustomerToken(customer);
        } catch (error) {
            if (error instanceof BadRequestException) throw error;
            this.handleError(error);
        }
    }

    async sendOtp(email: string) {
        try {
            // 1. Generate OTP in salon-service
            const otpResponse = await lastValueFrom(
                this.httpService.post(`${this.baseUrl}/otp/generate`, { email })
            );
            const { code } = otpResponse.data;

            // 2. Send Email via salon-service mail endpoint
            const mailData = {
                to: email,
                subject: 'Your Verification Code',
                html: `
                    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                        <h2 style="color: #235AFF;">Verification Code</h2>
                        <p>Hello,</p>
                        <p>Your verification code for Salon App is:</p>
                        <div style="font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; color: #235AFF;">
                            ${code}
                        </div>
                        <p>This code will expire in 10 minutes.</p>
                        <p>If you didn't request this code, please ignore this email.</p>
                    </div>
                `
            };

            await lastValueFrom(
                this.httpService.post(`${this.baseUrl}/mail/send`, mailData)
            );

            return { message: 'OTP sent successfully' };
        } catch (error) {
            console.error('Failed to send OTP:', error.response?.data || error.message);
            throw new BadRequestException('Failed to send verification code');
        }
    }

    async verifyOtp(email: string, code: string) {
        try {
            // 1. Verify OTP in salon-service
            await lastValueFrom(
                this.httpService.post(`${this.baseUrl}/otp/verify`, { email, code })
            );

            // 2. Activate customer
            const customer = await this.findCustomerByEmail(email);
            if (customer) {
                await lastValueFrom(
                    this.httpService.patch(`${this.baseUrl}/customers/${customer.id}`, { isVerified: true })
                );

                // Fetch updated customer to ensure generateCustomerToken uses isVerified: true
                const updatedCustomer = await this.findCustomerById(customer.id);
                return this.generateCustomerToken(updatedCustomer);
            }

            return { message: 'OTP verified successfully' };
        } catch (error) {
            console.error('OTP verification failed:', error.response?.data || error.message);
            throw new BadRequestException(error.response?.data?.message || 'Invalid or expired OTP');
        }
    }

    async loginCustomer(loginDto: { email: string; password: string }) {
        try {
            const customer = await this.findCustomerByEmail(loginDto.email, true);

            if (!customer) {
                throw new UnauthorizedException('Invalid credentials');
            }

            if (!customer.password) {
                throw new UnauthorizedException('Local login not set up for this account');
            }

            const isPasswordValid = await bcrypt.compare(loginDto.password, customer.password);
            if (!isPasswordValid) {
                throw new UnauthorizedException('Invalid credentials');
            }

            // Removed isVerified check to allow redirection on frontend
            /*
            if (!customer.isVerified) {
                throw new UnauthorizedException('Please verify your email first');
            }
            */

            if (!customer.isActive) {
                throw new UnauthorizedException('Your account is inactive');
            }

            return this.generateCustomerToken(customer);
        } catch (error) {
            if (error instanceof UnauthorizedException) throw error;
            if (error.response?.status === 404) {
                throw new UnauthorizedException('Invalid credentials');
            }
            throw error;
        }
    }

    async setPassword(customerId: string, password: string) {
        const customer = await this.findCustomerById(customerId);

        const hasLocal = customer.authProviders?.some((p: AuthProvider) => p.provider === 'local');
        const hashedPassword = await bcrypt.hash(password, 10);

        const updateData: any = { password: hashedPassword };

        if (!hasLocal) {
            // Add local auth provider
            updateData.authProviders = [
                ...(customer.authProviders || []),
                { provider: 'local' }
            ];
        }

        await lastValueFrom(
            this.httpService.patch(`${this.baseUrl}/customers/${customerId}`, updateData)
        );

        return { message: 'Password set successfully' };
    }

    // ============= BARBER AUTH =============
    async loginBarber(loginDto: { email: string; password: string }) {
        try {
            const response = await lastValueFrom(
                this.httpService.get(`${this.baseUrl}/barbers/email/${loginDto.email}`, {
                    params: { includePassword: 'true' }
                })
            );
            const barber = response.data;

            if (!barber) {
                throw new UnauthorizedException('Invalid credentials');
            }

            const isPasswordValid = await bcrypt.compare(loginDto.password, barber.password);
            if (!isPasswordValid) {
                throw new UnauthorizedException('Invalid credentials');
            }

            if (barber.status !== 'active') {
                throw new UnauthorizedException('Your account is not active');
            }

            return this.generateBarberToken(barber);
        } catch (error) {
            if (error instanceof UnauthorizedException) throw error;
            if (error.response?.status === 404) {
                throw new UnauthorizedException('Invalid credentials');
            }
            throw error;
        }
    }

    async changeBarberPassword(barberId: string, dto: ChangePasswordDto) {
        try {
            const response = await lastValueFrom(
                this.httpService.get(`${this.baseUrl}/barbers/${barberId}`, {
                    params: { includePassword: 'true' }
                })
            );
            const barber = response.data;

            if (!barber) {
                throw new BadRequestException('Barber not found');
            }

            const isPasswordValid = await bcrypt.compare(dto.currentPassword, barber.password);
            if (!isPasswordValid) {
                throw new BadRequestException('Invalid current password');
            }

            const hashedPassword = await bcrypt.hash(dto.newPassword, 10);
            await lastValueFrom(
                this.httpService.patch(`${this.baseUrl}/barbers/${barberId}`, { password: hashedPassword })
            );

            return { message: 'Password changed successfully' };
        } catch (error) {
            console.error('Change barber password error:', error.response?.data || error.message);
            throw new BadRequestException(error.response?.data?.message || 'Failed to change password');
        }
    }

    async registerBarber(registerDto: { email: string; password: string; name: string; phone?: string }) {
        try {
            // Check if barber exists
            const existing = await this.findBarberByEmail(registerDto.email);
            if (existing) {
                throw new BadRequestException('Email already registered');
            }

            // Create barber
            const barberData = {
                name: registerDto.name,
                email: registerDto.email,
                password: registerDto.password,
                phone: registerDto.phone,
                status: 'active', // Default to active for now or 'pending' if verification needed
            };

            const response = await lastValueFrom(
                this.httpService.post(`${this.baseUrl}/barbers`, barberData)
            ).catch(err => {
                console.error('Barber registration failed in salon-service:', err.response?.data || err.message);
                throw err;
            });
            const barber = response.data;

            return this.generateBarberToken(barber);
        } catch (error) {
            if (error instanceof BadRequestException) throw error;
            this.handleError(error);
        }
    }

    private async findBarberByEmail(email: string): Promise<any> {
        try {
            const response = await lastValueFrom(
                this.httpService.get(`${this.baseUrl}/barbers/email/${email}`)
            );
            return response.data;
        } catch (error) {
            if (error.response?.status === 404) return null;
            throw error;
        }
    }

    async validateToken(token: string) {
        try {
            const payload = this.jwtService.verify(token);

            // Fetch latest customer status if it's a customer token
            if (payload.userType === UserType.CUSTOMER) {
                const customer = await this.findCustomerById(payload.sub);
                if (customer) {
                    return {
                        valid: true,
                        user: {
                            ...payload,
                            isVerified: customer.isVerified,
                            name: customer.name,
                            email: customer.email,
                            phone: customer.phone,
                            avatar: customer.avatar,
                        }
                    };
                }
            } else if (payload.userType === UserType.BARBER) {
                const barber = await this.getBarberProfile(payload.sub);
                if (barber) {
                    return {
                        valid: true,
                        user: {
                            ...payload,
                            ...barber,
                        }
                    };
                }
            }

            return { valid: true, user: payload };
        } catch {
            return { valid: false };
        }
    }

    async getCustomerProfile(customerId: string) {
        const customer = await this.findCustomerById(customerId);
        const { password, ...rest } = customer
        return rest
    }

    async updateCustomerProfile(customerId: string, updateData: any) {
        // Exclude password and authProviders from update
        const { password, authProviders, ...safeUpdateData } = updateData;

        try {
            await lastValueFrom(
                this.httpService.patch(`${this.baseUrl}/customers/${customerId}`, safeUpdateData)
            );
            return this.getCustomerProfile(customerId);
        } catch (error: any) {
            if (error.response) {
                const status = error.response.status;
                const message = error.response.data?.message || 'Failed to update profile';
                throw new (require('@nestjs/common').HttpException)(message, status);
            }
            throw error;
        }
    }

    async getBarberProfile(barberId: string) {
        try {
            const response = await lastValueFrom(
                this.httpService.get(`${this.baseUrl}/barbers/${barberId}`)
            );
            const barber = response.data;
            const { password, ...rest } = barber
            return rest
        } catch (error: any) {
            if (error.response) {
                const status = error.response.status;
                const message = error.response.data?.message || 'Barber not found';
                throw new (require('@nestjs/common').HttpException)(message, status);
            }
            throw error;
        }
    }

    async updateBarberProfile(barberId: string, updateData: any) {
        try {
            const response = await lastValueFrom(
                this.httpService.patch(`${this.baseUrl}/barbers/${barberId}`, updateData)
            );
            return response.data;
        } catch (error: any) {
            if (error.response) {
                const status = error.response.status;
                const message = error.response.data?.message || 'Failed to update barber profile';
                throw new (require('@nestjs/common').HttpException)(message, status);
            }
            throw error;
        }
    }

    private async findCustomerByEmail(email: string, includePassword = false): Promise<any> {
        try {
            const response = await lastValueFrom(
                this.httpService.get(`${this.baseUrl}/customers/email/${email}`, {
                    params: includePassword ? { includePassword: 'true' } : {}
                })
            );
            const customer = response.data;
            const logMsg = `[DEBUG] findCustomerByEmail(${email}) result: ${JSON.stringify(customer)}\n`;
            fs.appendFileSync(path.join(process.cwd(), 'debug.log'), logMsg);
            return customer;
        } catch (error) {
            if (error.response?.status === 404) return null;
            throw error;
        }
    }

    private async findCustomerById(id: string, includePassword = false): Promise<any> {
        try {
            const response = await lastValueFrom(
                this.httpService.get(`${this.baseUrl}/customers/${id}`, {
                    params: includePassword ? { includePassword: 'true' } : {}
                })
            );
            const customer = response.data;
            const logMsg = `[DEBUG] findCustomerById(${id}) result: ${JSON.stringify(customer)}\n`;
            fs.appendFileSync(path.join(process.cwd(), 'debug.log'), logMsg);
            return customer;
        } catch (error: any) {
            if (error.response) {
                const status = error.response.status;
                const message = error.response.data?.message || 'Customer not found';
                throw new (require('@nestjs/common').HttpException)(message, status);
            }
            throw error;
        }
    }

    private generateBarberToken(barber: any) {
        const barberId = barber.id;
        const payload = {
            sub: barberId,
            email: barber.email,
            name: barber.name,
            userType: UserType.BARBER,
            branchId: barber.branchId,
        };

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: barberId,
                email: barber.email,
                name: barber.name,
                phone: barber.phone,
                userType: UserType.BARBER,
                branchId: barber.branchId,
                specialization: barber.specialization,
                avatar: barber.avatar,
                status: barber.status,
                isOnboarded: barber.isOnboarded || false,
                onboardingStep: barber.onboardingStep || 1,
            },
        };
    }

    private generateCustomerToken(customer: any) {
        const customerId = customer.id;
        const payload = {
            sub: customerId,
            email: customer.email,
            name: customer.name,
            userType: UserType.CUSTOMER,
            isVerified: customer.isVerified,
        };

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: customerId,
                email: customer.email,
                name: customer.name,
                phone: customer.phone,
                avatar: customer.avatar,
                userType: UserType.CUSTOMER,
                isVerified: customer.isVerified,
                authProviders: customer.authProviders?.map((p: AuthProvider) => p.provider) || [],
            },
        };
    }
}
