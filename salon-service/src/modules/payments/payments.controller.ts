import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto, UpdatePaymentDto, UpdatePaymentStatusDto } from './dto/create-payment.dto';
import { Payment } from './schemas/payment.schema';

@Controller('payments')
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService) { }

    @Post()
    async create(@Body() createPaymentDto: CreatePaymentDto): Promise<Payment> {
        return this.paymentsService.create(createPaymentDto);
    }

    @Get()
    async findAll(
        @Query('customerId') customerId?: string,
        @Query('bookingId') bookingId?: string,
        @Query('status') status?: string,
    ): Promise<Payment[]> {
        const filter: any = {};
        if (customerId) filter.customer_id = customerId;
        if (bookingId) filter.booking_id = bookingId;
        if (status) filter.status = status;
        return this.paymentsService.findAll(filter);
    }

    @Get(':id')
    async findById(@Param('id') id: string): Promise<Payment> {
        return this.paymentsService.findById(id);
    }

    @Patch(':id')
    async update(
        @Param('id') id: string,
        @Body() updateDto: UpdatePaymentDto,
    ): Promise<Payment> {
        return this.paymentsService.update(id, updateDto);
    }

    @Patch(':id/status')
    async updateStatus(
        @Param('id') id: string,
        @Body() updateStatusDto: UpdatePaymentStatusDto,
    ): Promise<Payment> {
        return this.paymentsService.update(id, { status: updateStatusDto.status });
    }

    @Delete(':id')
    async delete(@Param('id') id: string): Promise<void> {
        return this.paymentsService.delete(id);
    }

    @Delete()
    async deleteAll(): Promise<void> {
        return this.paymentsService.deleteAll();
    }
}
