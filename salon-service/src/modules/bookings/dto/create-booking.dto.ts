import { IsString, IsNotEmpty, IsDateString, IsNumber, IsOptional, IsArray, ValidateNested, IsMongoId } from 'class-validator';
import { Type } from 'class-transformer';

export class BookingServiceDto {
    @IsMongoId()
    @IsNotEmpty()
    service_id: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsNumber()
    @IsNotEmpty()
    price: number;

    @IsNumber()
    @IsNotEmpty()
    duration_minutes: number;
}

export class BookingPackageDto {
    @IsMongoId()
    @IsNotEmpty()
    package_id: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsNumber()
    @IsNotEmpty()
    price: number;

    @IsNumber()
    @IsNotEmpty()
    duration_minutes: number;
}

export class ReassignHistoryDto {
    @IsMongoId()
    @IsNotEmpty()
    old_barber_id: string;

    @IsMongoId()
    @IsNotEmpty()
    new_barber_id: string;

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
    old_date: string;

    @IsString()
    @IsNotEmpty()
    old_start_time: string;

    @IsString()
    @IsNotEmpty()
    old_end_time: string;

    @IsDateString()
    @IsNotEmpty()
    new_date: string;

    @IsString()
    @IsNotEmpty()
    new_start_time: string;

    @IsString()
    @IsNotEmpty()
    new_end_time: string;

    @IsMongoId()
    @IsNotEmpty()
    barber_id: string;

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
    customer_id: string;

    @IsMongoId()
    @IsNotEmpty()
    branch_id: string;

    @IsMongoId()
    @IsNotEmpty()
    barber_id: string;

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
    booking_date: string;

    @IsString()
    @IsNotEmpty()
    start_time: string;

    @IsString()
    @IsNotEmpty()
    end_time: string;

    @IsNumber()
    @IsNotEmpty()
    total_duration: number;

    @IsString()
    @IsOptional()
    notes?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ReassignHistoryDto)
    @IsOptional()
    reassign_history?: ReassignHistoryDto[];

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => RescheduleHistoryDto)
    @IsOptional()
    reschedule_history?: RescheduleHistoryDto[];
}

export class UpdateBookingDto extends CreateBookingDto { }

export class UpdateBookingStatusDto {
    @IsString()
    @IsNotEmpty()
    status: string;
}
