import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards, Req } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { Auth, UserType, AdminRole } from '../../common/decorators/user-type.decorator';

@Controller('bookings')
@UseGuards(JwtAuthGuard, UserTypeGuard)
export class BookingsController {
    constructor(
        private readonly bookingsService: BookingsService
    ) { }

    @Get()
    @Auth([
        { type: UserType.ADMIN },
        { type: UserType.BARBER },
        { type: UserType.CUSTOMER }
    ])
    async findAll(@Req() req: any) {
        return this.bookingsService.findAll(req.user);
    }

    @Get(':id')
    @Auth([
        { type: UserType.ADMIN },
        { type: UserType.BARBER },
        { type: UserType.CUSTOMER }
    ])
    async findOne(@Param('id') id: string, @Req() req: any) {
        return this.bookingsService.findOne(id, req.user);
    }

    @Patch(':id/status')
    @Auth([
        { type: UserType.ADMIN, roles: [AdminRole.BRANCH_ADMIN] },
        { type: UserType.CUSTOMER }
    ])
    async updateStatus(@Param('id') id: string, @Body('status') status: string) {
        return this.bookingsService.updateStatus(id, status);
    }

    @Patch(':id/reassign')
    @Auth([
        { type: UserType.ADMIN, roles: [AdminRole.BRANCH_ADMIN] }
    ])
    async reassign(
        @Param('id') id: string,
        @Body('newBarberId') newBarberId: string,
        @Req() req: any,
        @Body('note') note?: string
    ) {
        return this.bookingsService.reassign(id, newBarberId, req.user, note);
    }

    @Patch(':id/reschedule')
    @Auth([
        { type: UserType.ADMIN, roles: [AdminRole.BRANCH_ADMIN] }
    ])
    async reschedule(
        @Param('id') id: string,
        @Body() rescheduleData: any,
        @Req() req: any
    ) {
        return this.bookingsService.reschedule(id, rescheduleData, req.user);
    }
}
