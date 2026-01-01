import { Controller, Get, UseGuards, HttpCode, HttpStatus, Req, Param } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { AdminRole, Auth } from '../../common/decorators/user-type.decorator';
import { SuperAdminAccess } from '../../common/decorators/super-admin-access.decorator';
import { SuperAdminAccessGuard } from '../../common/guards/super-admin-access.guard';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('super-admin')
    @SuperAdminAccess({ permission: 'reports_view' })
    @Auth([AdminRole.SUPER_ADMIN])
    @HttpCode(HttpStatus.OK)
    async getSuperAdminDashboard() {
        return this.dashboardService.getSuperAdminDashboard();
    }

    @Get('branch-admin')
    @Auth([AdminRole.BRANCH_ADMIN])
    @HttpCode(HttpStatus.OK)
    async getBranchAdminDashboard(@Req() req: any) {
        return this.dashboardService.getBranchAdminDashboard(req.user.branchId);
    }

    @Get('branch/:branchId')
    @SuperAdminAccess({ permission: 'reports_view' })
    @Auth([AdminRole.SUPER_ADMIN])
    @HttpCode(HttpStatus.OK)
    async getBranchDashboard(@Param('branchId') branchId: string) {
        return this.dashboardService.getBranchAdminDashboard(branchId);
    }
}
