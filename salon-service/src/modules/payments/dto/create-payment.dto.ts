import { IsString, IsNotEmpty, IsNumber, IsEnum, IsOptional, IsMongoId } from 'class-validator';

export class CreatePaymentDto {
    @IsMongoId()
    @IsNotEmpty()
    bookingId: string;

    @IsMongoId()
    @IsNotEmpty()
    customerId: string;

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
    transactionId?: string;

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
