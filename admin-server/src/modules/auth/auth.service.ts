import { Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { comparePasswords } from '../utils/password.util';
import { AdminRole, Admin } from '../users/interfaces/admin.interface';
import { getTranslation } from '../../common/utils/translation.util';


@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) { }

    async login(loginDto: any, expectedRole: AdminRole) {
        // 1. Find admin user by email
        const user = await this.usersService.findByEmail(loginDto.email);
        if (!user) {
            throw new UnauthorizedException(getTranslation('ERROR.AUTH.INVALID_CREDENTIALS'));
        }

        // 2. Check role matches expected (cast through unknown for type compatibility)
        const userRole = user.role as unknown as AdminRole;
        if (userRole !== expectedRole) {
            throw new ForbiddenException(getTranslation('ERROR.ACCESS.FORBIDDEN'));
        }

        // 3. Verify password
        const isPasswordMatching = await comparePasswords(loginDto.password, user.password);
        if (!isPasswordMatching) {
            throw new UnauthorizedException(getTranslation('ERROR.AUTH.INVALID_CREDENTIALS'));
        }

        // 4. Create JWT payload and return response
        const payload = this.generatePayload(user);

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                branchId: user.branchId,
            },
        };
    }

    async validateToken(payload: any) {
        const user = await this.usersService.findById(payload.sub);
        if (!user) {
            throw new UnauthorizedException(getTranslation('ERROR.AUTH.USER_NOT_FOUND'));
        }

        // 1. Password hash check (Security)
        if (payload.passwordHash && payload.passwordHash !== user.password) {
            throw new UnauthorizedException(getTranslation('ERROR.AUTH.PASSWORD_CHANGED'));
        }

        // 2. Data synchronization check
        const dataChanged =
            payload.email !== user.email ||
            payload.name !== user.name ||
            payload.role !== user.role ||
            payload.branchId !== user.branchId ||
            JSON.stringify(payload.permissions || []) !== JSON.stringify(user.permissions || []);

        if (dataChanged) {
            const newPayload = this.generatePayload(user);
            return {
                valid: true,
                refreshed: true,
                access_token: this.jwtService.sign(newPayload),
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    branchId: user.branchId,
                }
            };
        }

        return { valid: true, refreshed: false };
    }

    private generatePayload(user: any) {
        const payload: any = {
            email: user.email,
            sub: user.id,
            name: user.name,
            role: user.role,
            passwordHash: user.password,
            permissions: user.permissions || [],
        };

        if (user.branchId) {
            payload.branchId = user.branchId;
        }

        return payload;
    }
}
