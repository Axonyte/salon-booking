import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { BookingsService } from '../../bookings/bookings.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';

@Controller('super-admin/bookings')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
@Auth([AdminRole.SUPER_ADMIN])
export class SuperAdminBookingsController {
    constructor(private readonly bookingsService: BookingsService) { }

    @Post()
    @SuperAdminAccess({ permission: 'branch_management' })
    async create(@Body() createBookingDto: any) {
        return this.bookingsService.create(createBookingDto);
    }

    @Get()
    @SuperAdminAccess({ permission: ['bookings', 'branch_management'] })
    async findAll(@Req() req: any) {
        return this.bookingsService.findAllBookings(req.user);
    }

    @Get(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async findOne(@Param('id') id: string) {
        return this.bookingsService.findBookingById(id);
    }

    @Patch(':id/status')
    @SuperAdminAccess({ permission: 'branch_management' })
    async updateStatus(@Param('id') id: string, @Body('status') status: string) {
        return this.bookingsService.updateBookingStatus(id, status);
    }

    @Patch(':id/reassign')
    @SuperAdminAccess({ permission: 'branch_management' })
    async reassign(@Param('id') id: string, @Body('newBarberId') newBarberId: string, @Body('note') note: string) {
        return this.bookingsService.reassign(id, newBarberId, note);
    }

    @Patch(':id/reschedule')
    @SuperAdminAccess({ permission: 'branch_management' })
    async reschedule(@Param('id') id: string, @Body() rescheduleData: any) {
        return this.bookingsService.reschedule(id, rescheduleData);
    }

    @Delete(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async remove(@Param('id') id: string) {
        return this.bookingsService.delete(id);
    }
}
