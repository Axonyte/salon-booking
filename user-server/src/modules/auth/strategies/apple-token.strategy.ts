import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-custom';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import jwksRsa from 'jwks-rsa';

@Injectable()
export class AppleTokenStrategy extends PassportStrategy(Strategy, 'apple-token') {
    private jwksClient: jwksRsa.JwksClient;

    constructor(private configService: ConfigService) {
        super();
        this.jwksClient = jwksRsa({
            jwksUri: 'https://appleid.apple.com/auth/keys',
            cache: true,
            cacheMaxAge: 86400000, // 24 hours
        });
    }

    async validate(request: any): Promise<any> {
        const { idToken, name } = request.body || {};

        if (!idToken) {
            return null;
        }

        try {
            // Decode token header to get kid
            const decodedToken = jwt.decode(idToken, { complete: true }) as jwt.Jwt | null;

            if (!decodedToken || !decodedToken.header.kid) {
                return null;
            }

            // Get the signing key from Apple's JWKS
            const key = await this.jwksClient.getSigningKey(decodedToken.header.kid);
            const publicKey = key.getPublicKey();

            // Verify the token
            const payload = jwt.verify(idToken, publicKey, {
                algorithms: ['RS256'],
                issuer: 'https://appleid.apple.com',
                audience: this.configService.get<string>('APPLE_CLIENT_ID'),
            }) as jwt.JwtPayload;

            return {
                provider: 'apple',
                providerId: payload.sub,
                email: payload.email,
                name: name || payload.email?.split('@')[0],
                emailVerified: payload.email_verified === 'true' || payload.email_verified === true,
            };
        } catch (error) {
            console.error('Apple token verification failed:', error);
            return null;
        }
    }
}
