import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Req, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard, UserTypeGuard } from '../../auth/guards';
import { UserTypes } from '../../auth/decorators';
import { UserType } from '../../auth/auth.service';
import { BookingsService } from '../../bookings/bookings.service';

@Controller('customer/bookings')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@UserTypes(UserType.CUSTOMER)
export class BookingsController {
    constructor(private readonly bookingsService: BookingsService) { }

    @Post()
    async create(@Body() createBookingDto: any, @Req() req: any) {
        // Automatically set customerId from token
        createBookingDto.customerId = req.user.sub;
        return this.bookingsService.create(createBookingDto);
    }

    @Get()
    async findAll(@Query() query: any, @Req() req: any) {
        // Automatically filter by customerId from token
        query.customerId = req.user.sub;
        const bookings = await this.bookingsService.findAll(query);
        return bookings;
    }

    @Get(':id')
    async findById(@Param('id') id: string) {
        return this.bookingsService.findById(id);
    }

    @Patch(':id')
    async update(@Param('id') id: string, @Body() updateDto: any, @Req() req: any) {
        const booking = await this.bookingsService.findById(id);
        if (booking.customerId !== req.user.sub) {
            throw new UnauthorizedException('You do not own this booking');
        }
        return this.bookingsService.update(id, updateDto);
    }

    @Patch(':id/status')
    async updateStatus(@Param('id') id: string, @Body() updateStatusDto: any, @Req() req: any) {
        const booking = await this.bookingsService.findById(id);
        if (booking.customerId !== req.user.sub) {
            throw new UnauthorizedException('You do not own this booking');
        }
        return this.bookingsService.update(`${id}/status`, updateStatusDto);
    }

    @Delete(':id')
    async delete(@Param('id') id: string, @Req() req: any) {
        const booking = await this.bookingsService.findById(id);
        if (booking.customerId !== req.user.sub) {
            throw new UnauthorizedException('You do not own this booking');
        }
        return this.bookingsService.delete(id);
    }
}
