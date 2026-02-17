import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard, UserTypeGuard } from '../auth/guards';
import { UserTypes, CurrentUser } from '../auth/decorators';
import { UserType } from '../auth/auth.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, UserTypeGuard)
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('barber')
    @UserTypes(UserType.BARBER)
    async getBarberDashboard(@CurrentUser('sub') barberId: string) {
        return this.dashboardService.getBarberDashboard(barberId);
    }

    @Get('customer')
    @UserTypes(UserType.CUSTOMER)
    async getCustomerDashboard(@CurrentUser('sub') customerId: string) {
        return this.dashboardService.getCustomerDashboard(customerId);
    }
}
