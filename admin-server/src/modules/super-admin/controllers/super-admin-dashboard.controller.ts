import { Controller, Get, Param, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { DashboardService } from '../../dashboard/dashboard.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';

@Controller('super-admin/dashboard')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
@Auth([AdminRole.SUPER_ADMIN])
export class SuperAdminDashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('stats')
    @SuperAdminAccess({ permission: 'dashboard' })
    @HttpCode(HttpStatus.OK)
    async getStats() {
        return this.dashboardService.getSuperAdminDashboard();
    }

    @Get('reports')
    @SuperAdminAccess({ permission: 'dashboard' })
    @HttpCode(HttpStatus.OK)
    async getGlobalReports(@Query('days') days?: string) {
        const parsed = days != null && days !== '' ? Number(days) : NaN;
        const n = Number.isFinite(parsed) ? parsed : undefined;
        return this.dashboardService.getGlobalReports(n);
    }

    @Get('reports/branch/:branchId')
    @SuperAdminAccess({ permission: 'dashboard' })
    @HttpCode(HttpStatus.OK)
    async getBranchReports(@Param('branchId') branchId: string, @Query('days') days?: string) {
        const parsed = days != null && days !== '' ? Number(days) : NaN;
        const n = Number.isFinite(parsed) ? parsed : undefined;
        return this.dashboardService.getBranchReports(branchId, n);
    }

    @Get('branch/:branchId')
    @SuperAdminAccess({ permission: 'branch_management' })
    @HttpCode(HttpStatus.OK)
    async getBranchDashboard(@Param('branchId') branchId: string) {
        return this.dashboardService.getBranchAdminDashboard(branchId);
    }
}
