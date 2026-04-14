import { Controller, Get, Param, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('super-admin')
    async getSuperAdminDashboard() {
        return this.dashboardService.getSuperAdminDashboard();
    }

    @Get('reports')
    async getGlobalReports(@Query('days') days?: string) {
        return this.dashboardService.getGlobalReports(days);
    }

    @Get('reports/branch/:branchId')
    async getBranchReports(@Param('branchId') branchId: string, @Query('days') days?: string) {
        return this.dashboardService.getBranchReports(branchId, days);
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
