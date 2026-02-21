import { IsString, IsNotEmpty, IsEmail, IsOptional, IsNumber, IsArray, IsEnum, IsObject } from 'class-validator';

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
    branchId?: string;

    @IsString()
    @IsOptional()
    bio?: string;

    @IsString()
    @IsOptional()
    experience?: string;

    @IsArray()
    @IsOptional()
    services?: string[];

    @IsArray()
    @IsOptional()
    gallery?: string[];

    @IsObject()
    @IsOptional()
    workingHours?: Record<string, any>;

    @IsEnum(['active', 'inactive', 'on_leave'])
    @IsOptional()
    status?: string;

    @IsOptional()
    isOnboarded?: boolean;

    @IsOptional()
    @IsNumber()
    onboardingStep?: number;
}

// UpdateBarberDto - all fields optional for PATCH updates
export class UpdateBarberDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsEmail()
    @IsOptional()
    email?: string;

    @IsString()
    @IsOptional()
    password?: string;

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
    branchId?: string;

    @IsString()
    @IsOptional()
    bio?: string;

    @IsString()
    @IsOptional()
    experience?: string;

    @IsArray()
    @IsOptional()
    services?: string[];

    @IsArray()
    @IsOptional()
    gallery?: string[];

    @IsObject()
    @IsOptional()
    workingHours?: Record<string, any>;

    @IsEnum(['active', 'inactive', 'on_leave'])
    @IsOptional()
    status?: string;

    @IsOptional()
    isOnboarded?: boolean;

    @IsOptional()
    @IsNumber()
    onboardingStep?: number;
}
