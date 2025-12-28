import { Injectable, UnauthorizedException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as crypto from 'crypto';
import { ConfigService } from '@nestjs/config';
import { BranchAccessSecret } from './schemas/branch-access-secret.schema';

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
        private readonly configService: ConfigService,
        @InjectModel(BranchAccessSecret.name) private branchAccessSecretModel: Model<BranchAccessSecret>,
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

    async generateBranchAccessToken(branchId: string, superAdminId: string) {
        const secretToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + 10); // Increased to 10 minutes to avoid clock drift issues

        await this.branchAccessSecretModel.create({
            secretToken,
            branchId,
            superAdminId,
            expiresAt,
        });

        const branchAdminUrl = this.configService.get<string>('BRANCH_ADMIN_CLIENT_URL') || 'http://localhost:3002';
        return {
            url: `${branchAdminUrl}/token-login?token=${secretToken}`,
        };
    }

    async loginWithBranchToken(token: string) {
        const secret = await this.branchAccessSecretModel.findOne({
            secretToken: token,
        });

        if (!secret) {
            throw new UnauthorizedException('Invalid access token');
        }

        if (secret.isUsed) {
            throw new UnauthorizedException('This access token has already been used');
        }

        if (secret.expiresAt < new Date()) {
            throw new UnauthorizedException('This access token has expired');
        }

        // Mark as used
        secret.isUsed = true;
        await secret.save();

        // Find a branch admin for this branch
        const branchAdmin = await this.usersService.findBranchAdminByBranchId(secret.branchId);
        if (!branchAdmin) {
            throw new NotFoundException('No administrator found for this branch');
        }

        // Generate JWT for the branch admin
        const payload: any = {
            email: branchAdmin.email,
            sub: branchAdmin._id,
            name: branchAdmin.name,
            userType: UserType.ADMIN,
            role: branchAdmin.role,
            branchId: branchAdmin.branchId,
            passwordHash: branchAdmin.password,
            impersonatedBy: secret.superAdminId, // Link to the Super Admin who initiated this
        };

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: branchAdmin._id,
                email: branchAdmin.email,
                name: branchAdmin.name,
                userType: UserType.ADMIN,
                role: branchAdmin.role,
                branchId: branchAdmin.branchId,
            },
        };
    }

    async verifySecret(token: string) {
        const secret = await this.branchAccessSecretModel.findOne({
            secretToken: token,
        });

        if (!secret) {
            return { valid: false, message: 'Invalid secret' };
        }

        if (secret.expiresAt < new Date()) {
            return { valid: false, message: 'Secret has expired' };
        }

        return { valid: true };
    }
}
