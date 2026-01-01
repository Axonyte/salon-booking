import { Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { comparePasswords } from '../utils/password.util';
import { AdminRole } from '../../common/decorators/user-type.decorator';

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
            throw new UnauthorizedException('Invalid credentials');
        }

        // 2. Check role matches expected (cast through unknown for type compatibility)
        const userRole = user.role as unknown as AdminRole;
        if (userRole !== expectedRole) {
            throw new ForbiddenException(`Access denied. This endpoint is for ${expectedRole} only.`);
        }

        // 3. Verify password
        const isPasswordMatching = await comparePasswords(loginDto.password, user.password);
        if (!isPasswordMatching) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // 4. Create JWT payload
        const payload: any = {
            email: user.email,
            sub: user._id,
            name: user.name,
            role: user.role,
            passwordHash: user.password,
        };

        // Include branch ID for Branch Admins
        if (user.branchId) {
            payload.branchId = user.branchId;
        }

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                role: user.role,
                branchId: user.branchId,
            },
        };
    }
}
