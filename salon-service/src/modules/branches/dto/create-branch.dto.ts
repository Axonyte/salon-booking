import { IsString, IsNotEmpty, IsPhoneNumber, IsOptional, IsBoolean, IsArray, ValidateNested, IsUrl } from 'class-validator';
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

    @IsUrl({}, { message: 'Invalid Google Maps URL' })
    @IsOptional()
    mapsUrl?: string;

    @IsBoolean()
    @IsOptional()
    isOpen?: boolean;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => WorkingHoursDto)
    @IsOptional()
    workingHours?: WorkingHoursDto[];
}

export class UpdateBranchDto extends CreateBranchDto { }

export class UpdateOperationalDto {
    @IsBoolean()
    @IsOptional()
    isOpen?: boolean;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => WorkingHoursDto)
    @IsOptional()
    workingHours?: WorkingHoursDto[];
}
