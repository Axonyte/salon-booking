import { Controller, Get, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../common/decorators/user-type.decorator';

@Controller('customers')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
@Auth([AdminRole.SUPER_ADMIN])
export class CustomersController {
    constructor(private readonly customersService: CustomersService) { }

    @Get()
    @SuperAdminAccess({ permission: 'customers' })
    async findAll(@Query() query: any) {
        return this.customersService.findAll(query);
    }

    @Get(':id')
    @SuperAdminAccess({ permission: 'customers' })
    async findById(@Param('id') id: string) {
        return this.customersService.findById(id);
    }

    @Get(':id/bookings')
    @SuperAdminAccess({ permission: 'customers' })
    async getBookings(@Param('id') id: string) {
        return this.customersService.getBookings(id);
    }

    @Patch(':id')
    @SuperAdminAccess({ permission: 'customers' })
    async update(@Param('id') id: string, @Body() updateData: any) {
        return this.customersService.update(id, updateData);
    }

    @Patch(':id/status')
    @SuperAdminAccess({ permission: 'customers' })
    async toggleStatus(@Param('id') id: string, @Body('isActive') isActive: boolean) {
        return this.customersService.update(id, { isActive });
    }
}
