import { IsString, IsNotEmpty, IsEmail, IsOptional, IsBoolean, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { PartialType } from '@nestjs/mapped-types';

class AuthProviderDto {
    @IsEnum(['local', 'google', 'apple'])
    provider: 'local' | 'google' | 'apple';

    @IsString()
    @IsOptional()
    providerId?: string;

    @IsEmail()
    @IsOptional()
    email?: string;
}

export class CreateCustomerDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsOptional()
    password?: string;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsString()
    @IsOptional()
    avatar?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => AuthProviderDto)
    @IsOptional()
    authProviders?: AuthProviderDto[];

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;

    @IsBoolean()
    @IsOptional()
    isVerified?: boolean;
}

export class UpdateCustomerDto extends PartialType(CreateCustomerDto) { }

