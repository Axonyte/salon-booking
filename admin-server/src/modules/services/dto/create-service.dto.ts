import { IsString, IsNotEmpty, IsNumber, IsBoolean, IsOptional, Min, Max, MinLength, MaxLength, IsInt } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateServiceDto {
    @IsString({ message: 'Service name must be a string' })
    @IsNotEmpty({ message: 'Service name is required' })
    @MinLength(2, { message: 'Service name must be at least 2 characters' })
    @MaxLength(100, { message: 'Service name must not exceed 100 characters' })
    @Transform(({ value }) => value?.trim())
    name: string;

    @IsString({ message: 'Description must be a string' })
    @IsOptional()
    @MaxLength(500, { message: 'Description must not exceed 500 characters' })
    @Transform(({ value }) => value?.trim())
    description?: string;

    @IsNumber({}, { message: 'Price must be a valid number' })
    @Min(0, { message: 'Price cannot be negative' })
    @Max(100000, { message: 'Price cannot exceed 100,000' })
    @Transform(({ value }) => typeof value === 'string' ? parseFloat(value) : value)
    price: number;

    @IsInt({ message: 'Duration must be a whole number (minutes)' })
    @Min(1, { message: 'Duration must be at least 1 minute' })
    @Max(480, { message: 'Duration cannot exceed 480 minutes (8 hours)' })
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
