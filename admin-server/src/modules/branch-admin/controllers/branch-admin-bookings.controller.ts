import { Controller, Get, Post, Put, Body, Param, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { BookingsService } from '../../bookings/bookings.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { ReqUser } from '../../../common/decorators/user.decorator';

@Controller('branch-admin/bookings')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@Auth([AdminRole.BRANCH_ADMIN])
export class BranchAdminBookingsController {
    constructor(private readonly bookingsService: BookingsService) { }

    @Get()
    @HttpCode(HttpStatus.OK)
    async findAll(@ReqUser() user: any) {
        // Debug logging
        console.log('[BRANCH-ADMIN-BOOKINGS] User from token:', {
            userId: user.userId,
            role: user.role,
            branchId: user.branchId,
            branchIdType: typeof user.branchId
        });

        const result = await this.bookingsService.findAllBookings({
            userType: 'ADMIN',
            role: user.role,
            branchId: user.branchId,
            userId: user.userId
        });

        console.log('[BRANCH-ADMIN-BOOKINGS] Bookings found:', result?.length || 0);
        return result;
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    async findOne(@Param('id') id: string, @ReqUser() user: any) {
        const booking = await this.bookingsService.findBookingById(id);
        const bookingBranchId = booking.branchId?.id || booking.branchId || booking.branch_id?.id || booking.branch_id;
        if (booking && bookingBranchId !== user.branchId) {
            return null;
        }
        return booking;
    }

    @Put(':id/status')
    @HttpCode(HttpStatus.OK)
    async updateStatus(@Param('id') id: string, @Body('status') status: string, @ReqUser() user: any) {
        const booking = await this.bookingsService.findBookingById(id);
        const bookingBranchId = booking.branchId?.id || booking.branchId || booking.branch_id?.id || booking.branch_id;
        if (!booking || bookingBranchId !== user.branchId) {
            throw new Error('Booking not found in your branch');
        }
        return this.bookingsService.updateBookingStatus(id, status);
    }

    @Put(':id/reassign')
    @HttpCode(HttpStatus.OK)
    async reassign(@Param('id') id: string, @Body() reassignDto: { barberId: string; note?: string }, @ReqUser() user: any) {
        const booking = await this.bookingsService.findBookingById(id);
        const bookingBranchId = booking.branchId?.id || booking.branchId || booking.branch_id?.id || booking.branch_id;
        if (!booking || bookingBranchId !== user.branchId) {
            throw new Error('Booking not found in your branch');
        }
        return this.bookingsService.reassign(id, reassignDto.barberId, reassignDto.note);
    }

    @Put(':id/reschedule')
    @HttpCode(HttpStatus.OK)
    async reschedule(@Param('id') id: string, @Body() rescheduleDto: any, @ReqUser() user: any) {
        const booking = await this.bookingsService.findBookingById(id);
        const bookingBranchId = booking.branchId?.id || booking.branchId || booking.branch_id?.id || booking.branch_id;
        if (!booking || bookingBranchId !== user.branchId) {
            throw new Error('Booking not found in your branch');
        }
        return this.bookingsService.reschedule(id, rescheduleDto);
    }
}
