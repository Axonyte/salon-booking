import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { PaymentsService } from '../../payments/payments.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';

@Controller('super-admin/payments')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
@Auth([AdminRole.SUPER_ADMIN])
export class SuperAdminPaymentsController {
    constructor(private readonly paymentsService: PaymentsService) { }

    @Post()
    @SuperAdminAccess({ permission: 'branch_management' })
    async create(@Body() createPaymentDto: any): Promise<any> {
        return this.paymentsService.create(createPaymentDto);
    }

    @Get()
    @SuperAdminAccess({ permission: 'branch_management' })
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
    @SuperAdminAccess({ permission: 'branch_management' })
    async findOne(@Param('id') id: string): Promise<any> {
        return this.paymentsService.findById(id);
    }

    @Patch(':id/status')
    @SuperAdminAccess({ permission: 'branch_management' })
    async updateStatus(
        @Param('id') id: string,
        @Body('status') status: string,
    ): Promise<any> {
        return this.paymentsService.updatePaymentStatus(id, status);
    }

    @Delete(':id')
    @SuperAdminAccess({ permission: 'branch_management' })
    async remove(@Param('id') id: string): Promise<void> {
        await this.paymentsService.delete(id);
    }
}
