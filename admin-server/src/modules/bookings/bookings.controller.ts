import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../common/decorators/user-type.decorator';

@Controller('bookings')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
export class BookingsController {
    constructor(private readonly bookingsService: BookingsService) { }

    @Post()
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async create(@Body() createBookingDto: any): Promise<any> {
        return this.bookingsService.create(createBookingDto);
    }

    @Get()
    @SuperAdminAccess({ permission: 'booking_view' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findAll(@Req() req: any): Promise<any[]> {
        return this.bookingsService.findAllBookings(req.user);
    }

    @Get(':id')
    @SuperAdminAccess({ resource: 'booking', permission: 'booking_view' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findOne(@Param('id') id: string): Promise<any> {
        return this.bookingsService.findBookingById(id);
    }

    @Patch(':id/status')
    @SuperAdminAccess({ resource: 'booking', permission: 'booking_view' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async updateStatus(
        @Param('id') id: string,
        @Body('status') status: string,
    ): Promise<any> {
        return this.bookingsService.updateBookingStatus(id, status);
    }

    @Patch(':id/reassign')
    @SuperAdminAccess({ resource: 'booking', permission: 'booking_view' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async reassign(
        @Param('id') id: string,
        @Body('barber_id') barber_id: string,
        @Body('note') note: string,
    ): Promise<any> {
        return this.bookingsService.reassign(id, barber_id, note);
    }

    @Patch(':id/reschedule')
    @SuperAdminAccess({ resource: 'booking', permission: 'booking_view' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async reschedule(
        @Param('id') id: string,
        @Body() rescheduleData: any,
    ): Promise<any> {
        return this.bookingsService.reschedule(id, rescheduleData);
    }

    @Delete(':id')
    @SuperAdminAccess({ resource: 'booking', permission: 'booking_view' })
    @Auth([AdminRole.SUPER_ADMIN])
    async remove(@Param('id') id: string): Promise<void> {
        await this.bookingsService.delete(id);
    }
}
