import { IsString, IsNotEmpty, IsDateString, IsNumber, IsOptional, IsArray, ValidateNested, IsMongoId, Min, Max, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { PartialType } from '@nestjs/mapped-types';

export class BookingServiceDto {
    @IsMongoId()
    @IsNotEmpty()
    serviceId: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsNumber()
    @IsNotEmpty()
    price: number;

    @IsNumber()
    @IsNotEmpty()
    durationMinutes: number;
}

export class BookingPackageDto {
    @IsMongoId()
    @IsNotEmpty()
    packageId: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsNumber()
    @IsNotEmpty()
    price: number;

    @IsNumber()
    @IsNotEmpty()
    durationMinutes: number;
}

export class ReassignHistoryDto {
    @IsMongoId()
    @IsNotEmpty()
    oldBarberId: string;

    @IsMongoId()
    @IsNotEmpty()
    newBarberId: string;

    @IsString()
    @IsOptional()
    note?: string;

    @IsDateString()
    @IsOptional()
    timestamp?: string;
}

export class RescheduleHistoryDto {
    @IsDateString()
    @IsNotEmpty()
    oldDate: string;

    @IsString()
    @IsNotEmpty()
    oldStartTime: string;

    @IsString()
    @IsNotEmpty()
    oldEndTime: string;

    @IsDateString()
    @IsNotEmpty()
    newDate: string;

    @IsString()
    @IsNotEmpty()
    newStartTime: string;

    @IsString()
    @IsNotEmpty()
    newEndTime: string;

    @IsMongoId()
    @IsNotEmpty()
    barberId: string;

    @IsString()
    @IsOptional()
    note?: string;

    @IsDateString()
    @IsOptional()
    timestamp?: string;
}

export class ReviewDto {
    @IsNumber()
    @Min(0)
    @Max(5)
    @IsNotEmpty()
    rating: number;

    @IsString()
    @IsOptional()
    note?: string;

    @IsDateString()
    @IsOptional()
    timestamp?: string;
}

export class PartyActionDto {
    @IsEnum(['pending', 'completed', 'cancelled'])
    @IsOptional()
    status?: string;

    @IsOptional()
    @ValidateNested()
    @Type(() => ReviewDto)
    review?: ReviewDto;
}

export class CreateBookingDto {
    @IsMongoId()
    @IsNotEmpty()
    customerId: string;

    @IsMongoId()
    @IsNotEmpty()
    branchId: string;

    @IsMongoId()
    @IsNotEmpty()
    barberId: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => BookingServiceDto)
    @IsOptional()
    services?: BookingServiceDto[];

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => BookingPackageDto)
    @IsOptional()
    packages?: BookingPackageDto[];

    @IsDateString()
    @IsNotEmpty()
    bookingDate: string;

    @IsString()
    @IsNotEmpty()
    startTime: string;

    @IsString()
    @IsNotEmpty()
    endTime: string;

    @IsNumber()
    @IsNotEmpty()
    totalDuration: number;

    @IsString()
    @IsOptional()
    status?: string;

    @IsString()
    @IsOptional()
    notes?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ReassignHistoryDto)
    @IsOptional()
    reassignHistory?: ReassignHistoryDto[];

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => RescheduleHistoryDto)
    @IsOptional()
    rescheduleHistory?: RescheduleHistoryDto[];

    @IsOptional()
    @ValidateNested()
    @Type(() => PartyActionDto)
    barberAction?: PartyActionDto;

    @IsOptional()
    @ValidateNested()
    @Type(() => PartyActionDto)
    customerAction?: PartyActionDto;
}

export class UpdateBookingDto extends PartialType(CreateBookingDto) { }

export class UpdateBookingStatusDto {
    @IsString()
    @IsNotEmpty()
    status: string;
}
