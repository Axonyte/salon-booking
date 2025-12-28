import { Controller, Get, UseGuards, HttpCode, HttpStatus, Req } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { Auth } from '../../common/decorators/user-type.decorator';
import { UserType, AdminRole } from '../../common/decorators/user-type.decorator';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, UserTypeGuard)
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('super-admin/stats')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN] }])
    @HttpCode(HttpStatus.OK)
    async getSuperAdminStats() {
        const stats = await this.dashboardService.getSuperAdminStats();
        const activity = await this.dashboardService.getRecentActivity();
        return {
            stats,
            activity,
        };
    }

    @Get('branch/stats')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.BRANCH_ADMIN] }])
    @HttpCode(HttpStatus.OK)
    async getBranchStats(@Req() req: any) {
        const branchId = req.user.branchId;
        const stats = await this.dashboardService.getBranchAdminStats(branchId);
        const activity = await this.dashboardService.getBranchRecentActivity(branchId);
        const charts = await this.dashboardService.getBranchChartData(branchId);
        return {
            stats,
            activity,
            charts,
        };
    }
}
