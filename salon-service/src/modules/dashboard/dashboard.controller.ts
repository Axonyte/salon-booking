import { Controller, Get, Param } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('super-admin')
    async getSuperAdminDashboard() {
        return this.dashboardService.getSuperAdminDashboard();
    }

    @Get('reports')
    async getGlobalReports() {
        return this.dashboardService.getGlobalReports();
    }

    @Get('reports/branch/:branchId')
    async getBranchReports(@Param('branchId') branchId: string) {
        return this.dashboardService.getBranchReports(branchId);
    }

    @Get('branch-admin/:branchId')
    async getBranchAdminDashboard(@Param('branchId') branchId: string) {
        return this.dashboardService.getBranchAdminDashboard(branchId);
    }

    @Get('barber/:barberId')
    async getBarberDashboard(@Param('barberId') barberId: string) {
        return this.dashboardService.getBarberDashboard(barberId);
    }

    @Get('customer/:customerId')
    async getCustomerDashboard(@Param('customerId') customerId: string) {
        return this.dashboardService.getCustomerDashboard(customerId);
    }
}
