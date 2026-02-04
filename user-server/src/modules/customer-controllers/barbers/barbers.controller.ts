import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, UserTypeGuard } from '../../auth/guards';
import { UserTypes } from '../../auth/decorators';
import { UserType } from '../../auth/auth.service';
import { BarbersService } from './barbers.service';
import { GalleryService } from '../gallery/gallery.service';
import { BookingsService } from '../../bookings/bookings.service';

@Controller('customer/barbers')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@UserTypes(UserType.CUSTOMER)
export class BarbersController {
    constructor(
        private readonly barbersService: BarbersService,
        private readonly galleryService: GalleryService,
        private readonly bookingsService: BookingsService,
    ) { }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.barbersService.findById(id);
    }

    @Get(':id/gallery')
    async findGallery(@Param('id') id: string) {
        return this.galleryService.findByBarber(id);
    }

    @Get(':id/availability')
    async getAvailability(
        @Param('id') barberId: string,
        @Query('date') date?: string,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        console.log('[BARBERS-AVAILABILITY] Request - barberId:', barberId, 'date:', date, 'startDate:', startDate, 'endDate:', endDate);

        const filter: any = {
            barberId,
            status: 'confirmed',
        };

        if (date) filter.bookingDate = date;
        if (startDate) filter.startDate = startDate;
        if (endDate) filter.endDate = endDate;

        const bookings = await this.bookingsService.findAll(filter);

        console.log('[BARBERS-AVAILABILITY] Found bookings:', bookings.length);
        return bookings;
    }
}
