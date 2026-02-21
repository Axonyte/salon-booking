import { IsString, IsOptional, IsArray, IsObject } from 'class-validator';

export class BarberUpdateProfileDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsString()
    @IsOptional()
    bio?: string;

    @IsString()
    @IsOptional()
    experience?: string;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    availableDays?: string[];

    @IsString()
    @IsOptional()
    startTime?: string;

    @IsString()
    @IsOptional()
    endTime?: string;

    @IsString()
    @IsOptional()
    avatar?: string;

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
    workingHours?: Record<string, any>;

    @IsOptional()
    isOnboarded?: boolean;

    @IsOptional()
    onboardingStep?: number;
}
