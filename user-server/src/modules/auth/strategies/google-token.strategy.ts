import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';

// @ts-ignore - passport-google-id-token types
const GoogleIdTokenStrategy = require('passport-google-id-token');

@Injectable()
export class GoogleTokenStrategy extends PassportStrategy(GoogleIdTokenStrategy, 'google-token') {
    constructor(private configService: ConfigService) {
        super({
            clientID: configService.get<string>('GOOGLE_CLIENT_ID'),
        });
    }

    async validate(parsedToken: any, googleId: string, done: Function) {
        const { payload } = parsedToken;

        const user = {
            provider: 'google',
            providerId: googleId,
            email: payload.email,
            name: payload.name || payload.email?.split('@')[0],
            avatar: payload.picture,
            emailVerified: payload.email_verified,
        };

        done(null, user);
    }
}
