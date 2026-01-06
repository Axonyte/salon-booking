import { IsString, IsNotEmpty, IsNumber, IsBoolean, IsOptional, Min, Max, MinLength, MaxLength, IsInt } from 'class-validator';
import { Transform } from 'class-transformer';
import { PartialType } from '@nestjs/mapped-types';

export class CreateServiceDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(2)
    @MaxLength(100)
    @Transform(({ value }) => value?.trim())
    name: string;

    @IsString()
    @IsOptional()
    @MaxLength(500)
    @Transform(({ value }) => value?.trim())
    description?: string;

    @IsNumber()
    @Min(0)
    @Max(100000)
    @Transform(({ value }) => typeof value === 'string' ? parseFloat(value) : value)
    price: number;

    @IsInt()
    @Min(1)
    @Max(480)
    @Transform(({ value }) => typeof value === 'string' ? parseInt(value, 10) : value)
    duration: number; // Duration in minutes

    @IsBoolean()
    @IsOptional()
    isGlobal?: boolean;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;

    @IsString()
    @IsOptional()
    branchId?: string;
}

export class UpdateServiceDto extends PartialType(CreateServiceDto) { }
