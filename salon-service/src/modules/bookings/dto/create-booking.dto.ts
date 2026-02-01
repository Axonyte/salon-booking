import { IsString, IsNotEmpty, IsDateString, IsNumber, IsOptional, IsArray, ValidateNested, IsMongoId } from 'class-validator';
import { Type } from 'class-transformer';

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
}

export class UpdateBookingDto extends CreateBookingDto { }

export class UpdateBookingStatusDto {
    @IsString()
    @IsNotEmpty()
    status: string;
}
