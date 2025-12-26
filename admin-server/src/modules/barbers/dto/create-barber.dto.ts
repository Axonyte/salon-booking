import { IsEmail, IsString, IsNotEmpty, IsOptional, IsEnum, IsArray, IsObject } from 'class-validator';

export class CreateBarberDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsString()
    @IsOptional()
    specialization?: string;

    @IsString()
    @IsOptional()
    avatar?: string;

    @IsString()
    @IsOptional()
    branchId?: string; // Usually injected by controller from user context

    @IsString()
    @IsOptional()
    bio?: string;

    @IsString()
    @IsOptional()
    experience?: string;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    services?: string[];

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    gallery?: string[];

    @IsObject()
    @IsOptional()
    workingHours?: { start: string; end: string };

    @IsEnum(['active', 'inactive'])
    @IsOptional()
    status?: string;
}
