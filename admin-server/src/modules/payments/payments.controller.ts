import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../common/decorators/user-type.decorator';

@Controller('payments')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService) { }

    @Post()
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async create(@Body() createPaymentDto: any): Promise<any> {
        return this.paymentsService.create(createPaymentDto);
    }

    @Get()
    @SuperAdminAccess({ permission: 'booking_view' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findAll(
        @Query('customerId') customerId?: string,
        @Query('bookingId') bookingId?: string,
        @Query('status') status?: string,
    ): Promise<any[]> {
        const params: any = {};
        if (customerId) params.customerId = customerId;
        if (bookingId) params.bookingId = bookingId;
        if (status) params.status = status;
        return this.paymentsService.findAll(params);
    }

    @Get(':id')
    @SuperAdminAccess({ resource: 'payment', permission: 'booking_view' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findOne(@Param('id') id: string): Promise<any> {
        return this.paymentsService.findById(id);
    }

    @Patch(':id/status')
    @SuperAdminAccess({ resource: 'payment', permission: 'booking_view' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async updateStatus(
        @Param('id') id: string,
        @Body('status') status: string,
    ): Promise<any> {
        return this.paymentsService.updatePaymentStatus(id, status);
    }

    @Delete(':id')
    @SuperAdminAccess({ resource: 'payment', permission: 'booking_view' })
    @Auth([AdminRole.SUPER_ADMIN])
    async remove(@Param('id') id: string): Promise<void> {
        await this.paymentsService.delete(id);
    }
}
