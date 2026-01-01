import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
    constructor(private readonly bookingsService: BookingsService) { }

    @Post()
    async create(@Body() createBookingDto: any) {
        return this.bookingsService.create(createBookingDto);
    }

    @Get()
    async findAll(@Query() query: any) {
        return this.bookingsService.findAll(query);
    }

    @Get(':id')
    async findById(@Param('id') id: string) {
        return this.bookingsService.findById(id);
    }

    @Patch(':id')
    async update(@Param('id') id: string, @Body() updateDto: any) {
        return this.bookingsService.update(id, updateDto);
    }

    @Delete(':id')
    async delete(@Param('id') id: string) {
        return this.bookingsService.delete(id);
    }
}
