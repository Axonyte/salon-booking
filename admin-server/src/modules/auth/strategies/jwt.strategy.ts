import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        private readonly configService: ConfigService,
        private readonly usersService: UsersService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_SECRET') || 'secretKey',
        });
    }

    async validate(payload: any) {
        // Fetch user from database to verify they still exist and get latest data
        const user = await this.usersService.findById(payload.sub);

        if (!user) {
            throw new UnauthorizedException('User no longer exists');
        }

        // Return fresh user data from database
        return {
            userId: (user as any)._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role,
            branchId: user.branchId,
        };
    }
}
