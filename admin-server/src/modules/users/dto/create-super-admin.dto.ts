import { IsEmail, IsString, IsNotEmpty, MinLength, IsEnum, IsOptional, IsArray } from 'class-validator';
import { AdminRole } from '../../../common/decorators/user-type.decorator';

export class CreateSuperAdminDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    password: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEnum(AdminRole)
    @IsOptional()
    role?: AdminRole;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    permissions?: string[];
}
