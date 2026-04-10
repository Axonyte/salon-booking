import { Controller, Get, Param, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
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
    async getGlobalReports() {
        return this.dashboardService.getGlobalReports();
    }

    @Get('reports/branch/:branchId')
    @SuperAdminAccess({ permission: 'dashboard' })
    @HttpCode(HttpStatus.OK)
    async getBranchReports(@Param('branchId') branchId: string) {
        return this.dashboardService.getBranchReports(branchId);
    }

    @Get('branch/:branchId')
    @SuperAdminAccess({ permission: 'branch_management' })
    @HttpCode(HttpStatus.OK)
    async getBranchDashboard(@Param('branchId') branchId: string) {
        return this.dashboardService.getBranchAdminDashboard(branchId);
    }
}
