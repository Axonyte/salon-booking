import { Controller, Get, Query, UseGuards, Param, Patch, Body } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard, UserTypeGuard } from '../auth/guards';
import { UserTypes } from '../auth/decorators';
import { UserType } from '../auth/auth.service';

@Controller('bookings')
@UseGuards(JwtAuthGuard, UserTypeGuard)
export class BookingsController {
    constructor(private readonly bookingsService: BookingsService) { }

    @Get()
    @UserTypes(UserType.BARBER, UserType.CUSTOMER)
    async findAll(
        @Query('branchId') branchId?: string,
        @Query('customerId') customerId?: string,
        @Query('barberId') barberId?: string,
        @Query('status') status?: string,
        @Query('bookingDate') bookingDate?: string,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        return this.bookingsService.findAll({
            branchId,
            customerId,
            barberId,
            status,
            bookingDate,
            startDate,
            endDate,
        });
    }

    @Get(':id')
    @UserTypes(UserType.BARBER, UserType.CUSTOMER)
    async findById(@Param('id') id: string) {
        return this.bookingsService.findById(id);
    }

    @Patch(':id/status')
    @UserTypes(UserType.BARBER, UserType.CUSTOMER)
    async updateStatus(
        @Param('id') id: string,
        @Body() updateStatusDto: any,
    ) {
        return this.bookingsService.update(`${id}/status`, updateStatusDto);
    }
}
