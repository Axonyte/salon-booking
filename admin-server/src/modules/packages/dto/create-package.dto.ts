import { IsString, IsNotEmpty, IsNumber, IsBoolean, IsOptional, Min, Max, MinLength, MaxLength, IsArray, IsMongoId } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreatePackageDto {
    @IsString({ message: 'Package name must be a string' })
    @IsNotEmpty({ message: 'Package name is required' })
    @MinLength(2, { message: 'Package name must be at least 2 characters' })
    @MaxLength(100, { message: 'Package name must not exceed 100 characters' })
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

    @IsArray({ message: 'Services must be an array' })
    @IsMongoId({ each: true, message: 'Each service reference must be a valid ID' })
    @IsNotEmpty({ message: 'At least one service is required for a package' })
    services: string[];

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
