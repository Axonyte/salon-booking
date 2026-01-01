import { IsString, IsNotEmpty, IsNumber, IsEnum, IsOptional, IsMongoId } from 'class-validator';

export class CreatePaymentDto {
    @IsMongoId()
    @IsNotEmpty()
    booking_id: string;

    @IsMongoId()
    @IsNotEmpty()
    customer_id: string;

    @IsNumber()
    @IsNotEmpty()
    amount: number;

    @IsEnum(['pending', 'completed', 'failed', 'refunded'])
    @IsOptional()
    status?: string;

    @IsEnum(['cash', 'card', 'online'])
    @IsNotEmpty()
    method: string;

    @IsString()
    @IsOptional()
    transaction_id?: string;

    @IsString()
    @IsOptional()
    notes?: string;
}

export class UpdatePaymentDto extends CreatePaymentDto { }

export class UpdatePaymentStatusDto {
    @IsEnum(['pending', 'completed', 'failed', 'refunded'])
    @IsNotEmpty()
    status: string;
}
