import { Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { comparePasswords } from '../utils/password.util';
import { UserRole } from '../users/schemas/user.schema';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
    ) { }

    async login(loginDto: any, expectedRole: UserRole) {
        const user = await this.usersService.findByEmail(loginDto.email);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        if (user.role !== expectedRole) {
            throw new ForbiddenException(`Access denied. This endpoint is for ${expectedRole} only.`);
        }

        const isPasswordMatching = await comparePasswords(loginDto.password, user.password);
        if (!isPasswordMatching) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const payload = {
            email: user.email,
            sub: user._id,
            name: user.name,
            role: user.role,
            branchId: user.branchId
        };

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
