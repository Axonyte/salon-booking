import { IsEmail, IsString, IsNotEmpty, MinLength, IsOptional, IsEnum, IsArray } from 'class-validator';
import { AdminRole } from '../../../common/decorators/user-type.decorator';

export class CreateBranchAdminDto {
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

    @IsString()
    @IsOptional()
    branchId?: string;

    @IsEnum(AdminRole)
    @IsOptional()
    role?: AdminRole;
}
