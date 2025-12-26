import { IsString, IsNotEmpty, IsNumber, IsBoolean, IsOptional, Min } from 'class-validator';

export class CreateServiceDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsNumber()
    @Min(0)
    price: number;

    @IsString()
    @IsNotEmpty()
    duration: string;

    @IsBoolean()
    @IsOptional()
    isGlobal?: boolean;

    @IsString()
    @IsOptional()
    branchId?: string;
}
