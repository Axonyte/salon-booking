import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';
import * as bcrypt from 'bcrypt';
import { BaseProxyService } from '../../common/services/base-proxy.service';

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

            // Hash password
            const hashedPassword = await bcrypt.hash(registerDto.password, 10);

            // Create customer with local auth provider
            const customerData = {
                name: registerDto.name,
                email: registerDto.email,
                password: hashedPassword,
                phone: registerDto.phone,
                authProviders: [{ provider: 'local' }],
            };

            const response = await lastValueFrom(
                this.httpService.post(`${this.baseUrl}/customers`, customerData)
            );
            const customer = response.data;

            return this.generateCustomerToken(customer);
        } catch (error) {
            if (error instanceof BadRequestException) throw error;
            this.handleError(error);
        }
    }

    async loginCustomer(loginDto: { email: string; password: string }) {
        try {
            const customer = await this.findCustomerByEmail(loginDto.email);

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
                this.httpService.get(`${this.baseUrl}/barbers/email/${loginDto.email}`)
            );
            const barber = response.data;

            if (!barber) {
                throw new UnauthorizedException('Invalid credentials');
            }

            const isPasswordValid = await bcrypt.compare(loginDto.password, barber.password);
            if (!isPasswordValid) {
                throw new UnauthorizedException('Invalid credentials');
            }

            const barberId = barber.id;
            const payload = {
                sub: barberId,
                email: barber.email,
                name: barber.name,
                userType: UserType.BARBER,
                branchId: barber.branchId,
                passwordHash: barber.password,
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
                },
            };
        } catch (error) {
            if (error instanceof UnauthorizedException) throw error;
            if (error.response?.status === 404) {
                throw new UnauthorizedException('Invalid credentials');
            }
            throw error;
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

    private async findCustomerByEmail(email: string): Promise<any> {
        try {
            const response = await lastValueFrom(
                this.httpService.get(`${this.baseUrl}/customers/email/${email}`)
            );
            return response.data;
        } catch (error) {
            if (error.response?.status === 404) return null;
            throw error;
        }
    }

    private async findCustomerById(id: string): Promise<any> {
        try {
            const response = await lastValueFrom(
                this.httpService.get(`${this.baseUrl}/customers/${id}`)
            );
            return response.data;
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
            passwordHash: barber.password,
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
            passwordHash: customer.password || '',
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
                authProviders: customer.authProviders?.map((p: AuthProvider) => p.provider) || [],
            },
        };
    }
}
