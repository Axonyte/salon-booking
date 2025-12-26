import { IsString, IsNotEmpty, IsBoolean, IsOptional, IsObject, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class WorkingHoursDto {
    @IsString()
    @IsNotEmpty()
    day: string;

    @IsString()
    @IsNotEmpty()
    open: string;

    @IsString()
    @IsNotEmpty()
    close: string;

    @IsBoolean()
    @IsOptional()
    closed?: boolean;
}

export class CreateBranchDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    address: string;

    @IsString()
    @IsNotEmpty()
    phone: string;

    @IsString()
    @IsOptional()
    mapsUrl?: string;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;

    @IsBoolean()
    @IsOptional()
    isOpen?: boolean;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => WorkingHoursDto)
    @IsOptional()
    workingHours?: WorkingHoursDto[];

    @IsObject()
    @IsOptional()
    metadata?: Record<string, any>;
}

export class UpdateBranchDto extends CreateBranchDto { }

export class UpdateOperationalDto {
    @IsString()
    @IsOptional()
    address?: string;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsString()
    @IsOptional()
    mapsUrl?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => WorkingHoursDto)
    @IsOptional()
    workingHours?: WorkingHoursDto[];
}
