import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { BarbersModule } from '../barbers/barbers.module';
import { CustomersModule } from '../customers/customers.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { MongooseModule } from '@nestjs/mongoose';
import { BranchAccessSecret, BranchAccessSecretSchema } from './schemas/branch-access-secret.schema';


@Module({
  imports: [
    UsersModule,
    BarbersModule,
    CustomersModule,
    PassportModule,
    MongooseModule.forFeature([{ name: BranchAccessSecret.name, schema: BranchAccessSecretSchema }]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'secretKey',
        signOptions: { expiresIn: '1d' },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [AuthService, JwtStrategy],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule { }
