import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, UpdateBookingDto, UpdateBookingStatusDto } from './dto/create-booking.dto';
import { Booking } from './schemas/booking.schema';

@Controller('bookings')
export class BookingsController {
    constructor(private readonly bookingsService: BookingsService) { }

    @Post()
    async create(@Body() createBookingDto: CreateBookingDto): Promise<Booking> {
        return this.bookingsService.create(createBookingDto);
    }

    @Get()
    async findAll(
        @Query('branchId') branchId?: string,
        @Query('customerId') customerId?: string,
        @Query('barberId') barberId?: string,
        @Query('status') status?: string,
    ): Promise<Booking[]> {
        const filter: any = {};
        if (branchId) filter.branch_id = branchId;
        if (customerId) filter.customer_id = customerId;
        if (barberId) filter.barber_id = barberId;
        if (status) filter.booking_status = status;
        return this.bookingsService.findAll(filter);
    }

    @Get(':id')
    async findById(@Param('id') id: string): Promise<Booking> {
        return this.bookingsService.findById(id);
    }

    @Patch(':id')
    async update(
        @Param('id') id: string,
        @Body() updateDto: UpdateBookingDto,
    ): Promise<Booking> {
        return this.bookingsService.update(id, updateDto);
    }

    @Patch(':id/status')
    async updateStatus(
        @Param('id') id: string,
        @Body() updateStatusDto: UpdateBookingStatusDto,
    ): Promise<Booking> {
        return this.bookingsService.update(id, { booking_status: updateStatusDto.status });
    }

    @Delete(':id')
    async delete(@Param('id') id: string): Promise<void> {
        return this.bookingsService.delete(id);
    }

    @Delete()
    async deleteAll(): Promise<void> {
        return this.bookingsService.deleteAll();
    }
}
