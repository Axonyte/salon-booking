import { Controller, Get, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { DashboardService } from '../../dashboard/dashboard.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { ReqUser } from '../../../common/decorators/user.decorator';

@Controller('branch-admin/dashboard')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@Auth([AdminRole.BRANCH_ADMIN])
export class BranchAdminDashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get('stats')
    @HttpCode(HttpStatus.OK)
    async getStats(@ReqUser() user: any) {
        // Simple role check is enough as per requirements. 
        // We use the branchId from the authenticated user's token.
        return this.dashboardService.getBranchAdminDashboard(user.branchId);
    }
}
