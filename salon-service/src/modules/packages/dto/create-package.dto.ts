import { IsString, IsNotEmpty, IsNumber, IsBoolean, IsOptional, Min, Max, MinLength, MaxLength, IsArray, IsMongoId } from 'class-validator';
import { Transform } from 'class-transformer';
import { PartialType } from '@nestjs/mapped-types';

export class CreatePackageDto {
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

    @IsArray()
    @IsMongoId({ each: true })
    @IsNotEmpty()
    services: string[];

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;

    @IsString()
    @IsNotEmpty()
    branchId: string;

    @IsString()
    @IsOptional()
    @MaxLength(500)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    imageKey?: string;
}

export class UpdatePackageDto extends PartialType(CreatePackageDto) { }
