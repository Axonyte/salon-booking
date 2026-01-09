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

            // Check if local auth is enabled
            const hasLocalAuth = customer.authProviders?.some((p: AuthProvider) => p.provider === 'local');
            if (!hasLocalAuth || !customer.password) {
                throw new UnauthorizedException('Please use Google or Apple to login');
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

    async googleAuth(userData: { providerId: string; email: string; name: string; avatar?: string }) {
        try {
            let customer = await this.findCustomerByEmail(userData.email);

            if (customer) {
                // Check if Google is already linked
                const hasGoogle = customer.authProviders?.some((p: AuthProvider) => p.provider === 'google');

                if (!hasGoogle) {
                    // Link Google to existing account
                    customer = await this.linkAuthProvider(customer._id, {
                        provider: 'google',
                        providerId: userData.providerId,
                    });
                }

                // Update avatar if provided
                if (userData.avatar && !customer.avatar) {
                    await lastValueFrom(
                        this.httpService.patch(`${this.baseUrl}/customers/${customer._id}`, { avatar: userData.avatar })
                    );
                }
            } else {
                // Create new customer
                const customerData = {
                    name: userData.name,
                    email: userData.email,
                    avatar: userData.avatar,
                    authProviders: [{ provider: 'google', providerId: userData.providerId }],
                };

                const response = await lastValueFrom(
                    this.httpService.post(`${this.baseUrl}/customers`, customerData)
                );
                customer = response.data;
            }

            return this.generateCustomerToken(customer);
        } catch (error) {
            this.handleError(error);
        }
    }

    async appleAuth(userData: { providerId: string; email: string; name?: string }) {
        try {
            // For Apple, email may differ from primary email, so we search by providerId first
            let customer = await this.findCustomerByAppleId(userData.providerId);

            if (!customer) {
                // Try to find by email (for linking)
                customer = await this.findCustomerByEmail(userData.email);
            }

            if (customer) {
                // Check if Apple is already linked
                const hasApple = customer.authProviders?.some((p: AuthProvider) => p.provider === 'apple');

                if (!hasApple) {
                    // Link Apple to existing account
                    customer = await this.linkAuthProvider(customer._id, {
                        provider: 'apple',
                        providerId: userData.providerId,
                        email: userData.email,  // Store Apple's email separately
                    });
                }
            } else {
                // Create new customer
                const customerData = {
                    name: userData.name || userData.email.split('@')[0],
                    email: userData.email,
                    authProviders: [{
                        provider: 'apple',
                        providerId: userData.providerId,
                        email: userData.email
                    }],
                };

                const response = await lastValueFrom(
                    this.httpService.post(`${this.baseUrl}/customers`, customerData)
                );
                customer = response.data;
            }

            return this.generateCustomerToken(customer);
        } catch (error) {
            this.handleError(error);
        }
    }

    async linkGoogle(customerId: string, userData: { providerId: string; email: string }) {
        const customer = await this.findCustomerById(customerId);

        // Verify email matches
        if (customer.email !== userData.email) {
            throw new BadRequestException('Google email must match your account email');
        }

        const hasGoogle = customer.authProviders?.some((p: AuthProvider) => p.provider === 'google');
        if (hasGoogle) {
            throw new BadRequestException('Google is already linked');
        }

        await this.linkAuthProvider(customerId, {
            provider: 'google',
            providerId: userData.providerId,
        });

        return { message: 'Google linked successfully' };
    }

    async linkApple(customerId: string, userData: { providerId: string; email: string }) {
        const customer = await this.findCustomerById(customerId);

        const hasApple = customer.authProviders?.some((p: AuthProvider) => p.provider === 'apple');
        if (hasApple) {
            throw new BadRequestException('Apple is already linked');
        }

        await this.linkAuthProvider(customerId, {
            provider: 'apple',
            providerId: userData.providerId,
            email: userData.email,
        });

        return { message: 'Apple linked successfully' };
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

            const payload = {
                sub: barber._id,
                email: barber.email,
                name: barber.name,
                userType: UserType.BARBER,
                branchId: barber.branchId,
                passwordHash: barber.password,
            };

            return {
                access_token: this.jwtService.sign(payload),
                user: {
                    id: barber._id,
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

    // ============= HELPERS =============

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
        return {
            id: customer._id,
            email: customer.email,
            name: customer.name,
            phone: customer.phone,
            avatar: customer.avatar,
            isActive: customer.isActive,
            authProviders: customer.authProviders?.map((p: AuthProvider) => p.provider) || [],
        };
    }

    async getBarberProfile(barberId: string) {
        const response = await lastValueFrom(
            this.httpService.get(`${this.baseUrl}/barbers/${barberId}`)
        );
        const barber = response.data;
        return {
            id: barber._id,
            email: barber.email,
            name: barber.name,
            phone: barber.phone,
            branchId: barber.branchId,
            specialization: barber.specialization,
            avatar: barber.avatar,
            bio: barber.bio,
            experience: barber.experience,
            status: barber.status,
        };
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
        const response = await lastValueFrom(
            this.httpService.get(`${this.baseUrl}/customers/${id}`)
        );
        return response.data;
    }

    private async findCustomerByAppleId(appleId: string): Promise<any> {
        try {
            const response = await lastValueFrom(
                this.httpService.get(`${this.baseUrl}/customers`, {
                    params: { 'authProviders.providerId': appleId }
                })
            );
            const customers = response.data;
            return customers.length > 0 ? customers[0] : null;
        } catch {
            return null;
        }
    }

    private async linkAuthProvider(customerId: string, provider: AuthProvider): Promise<any> {
        const customer = await this.findCustomerById(customerId);
        const authProviders = [...(customer.authProviders || []), provider];

        const response = await lastValueFrom(
            this.httpService.patch(`${this.baseUrl}/customers/${customerId}`, { authProviders })
        );
        return response.data;
    }

    private generateCustomerToken(customer: any) {
        const payload = {
            sub: customer._id,
            email: customer.email,
            name: customer.name,
            userType: UserType.CUSTOMER,
            passwordHash: customer.password || '',
        };

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: customer._id,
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
