export class CreatePaymentDto {
    booking_id: string;
    customer_id: string;
    amount: number;
    status?: string;
    method?: string;
    transaction_id?: string;
    notes?: string;
}
