import { Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { comparePasswords } from '../utils/password.util';
import { UserRole } from '../users/schemas/user.schema';
import { UserType, AdminRole } from '../../common/decorators/user-type.decorator';
import { BarbersService } from '../barbers/barbers.service';
import { CustomersService } from '../customers/customers.service';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly barbersService: BarbersService,
        private readonly customersService: CustomersService,
        private readonly jwtService: JwtService,
    ) { }

    async login(loginDto: any, userType: UserType, expectedAdminRole?: AdminRole) {
        let user: any;

        // 1. Fetch user from correct collection based on UserType
        switch (userType) {
            case UserType.ADMIN:
                user = await this.usersService.findByEmail(loginDto.email);
                break;
            case UserType.BARBER:
                user = await this.barbersService.findByEmail(loginDto.email);
                break;
            case UserType.CUSTOMER:
                user = await this.customersService.findByEmail(loginDto.email);
                break;
        }
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // 2. Additional role check for admins
        if (userType === UserType.ADMIN && expectedAdminRole && user.role !== expectedAdminRole) {
            throw new ForbiddenException(`Access denied. This endpoint is for ${expectedAdminRole} only.`);
        }

        // 3. Verify password
        const isPasswordMatching = await comparePasswords(loginDto.password, user.password);
        if (!isPasswordMatching) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // 4. Create payload with UserType and optional AdminRole
        const payload: any = {
            email: user.email,
            sub: user._id,
            name: user.name,
            userType: userType,
            passwordHash: user.password, // Include hash for active verification in Guard
        };

        // If ADMIN, include the specific role
        if (userType === UserType.ADMIN) {
            payload.role = user.role;
        }

        // Include branch ID for Barbers or Branch Admins
        if (user.branchId) {
            payload.branchId = user.branchId;
        }

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                userType: userType,
                role: userType === UserType.ADMIN ? user.role : undefined,
                branchId: user.branchId,
            },
        };
    }
}
