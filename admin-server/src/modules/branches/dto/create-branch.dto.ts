import { IsString, IsNotEmpty, IsBoolean, IsOptional, IsObject } from 'class-validator';

export class CreateBranchDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    location: string;

    @IsString()
    @IsNotEmpty()
    contactNumber: string;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;

    @IsObject()
    @IsOptional()
    metadata?: Record<string, any>;
}
