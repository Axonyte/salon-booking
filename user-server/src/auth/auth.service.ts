import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';
import * as bcrypt from 'bcrypt';
import { BaseProxyService } from '../common/services/base-proxy.service';

export enum UserType {
    CUSTOMER = 'CUSTOMER',
    BARBER = 'BARBER',
}

@Injectable()
export class AuthService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
        private readonly jwtService: JwtService,
    ) {
        super(httpService, configService, ''); // Base endpoint empty as we access multiple
    }

    async loginCustomer(loginDto: { email: string; password: string }) {
        try {
            // Fetch customer from salon-service
            const response = await lastValueFrom(this.httpService.get(`${this.baseUrl}/customers/email/${loginDto.email}`));
            const customer = response.data;

            if (!customer) {
                throw new UnauthorizedException('Invalid credentials');
            }

            // Verify password
            const isPasswordValid = await bcrypt.compare(loginDto.password, customer.password);
            if (!isPasswordValid) {
                throw new UnauthorizedException('Invalid credentials');
            }

            // Generate JWT
            const payload = {
                sub: customer._id,
                email: customer.email,
                name: customer.name,
                userType: UserType.CUSTOMER,
                passwordHash: customer.password,
            };

            return {
                access_token: this.jwtService.sign(payload),
                user: {
                    id: customer._id,
                    email: customer.email,
                    name: customer.name,
                    phone: customer.phone,
                    userType: UserType.CUSTOMER,
                },
            };
        } catch (error) {
            if (error.response?.status === 404) {
                throw new UnauthorizedException('Invalid credentials');
            }
            throw error;
        }
    }

    async loginBarber(loginDto: { email: string; password: string }) {
        try {
            // Fetch barber from salon-service
            const response = await lastValueFrom(this.httpService.get(`${this.baseUrl}/barbers/email/${loginDto.email}`));
            const barber = response.data;

            if (!barber) {
                throw new UnauthorizedException('Invalid credentials');
            }

            // Verify password
            const isPasswordValid = await bcrypt.compare(loginDto.password, barber.password);
            if (!isPasswordValid) {
                throw new UnauthorizedException('Invalid credentials');
            }

            // Generate JWT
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
            if (error.response?.status === 404) {
                throw new UnauthorizedException('Invalid credentials');
            }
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
        const response = await lastValueFrom(this.httpService.get(`${this.baseUrl}/customers/${customerId}`));
        const customer = response.data;
        return {
            id: customer._id,
            email: customer.email,
            name: customer.name,
            phone: customer.phone,
            isActive: customer.isActive,
        };
    }

    async getBarberProfile(barberId: string) {
        const response = await lastValueFrom(this.httpService.get(`${this.baseUrl}/barbers/${barberId}`));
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
}
