import { Controller, Get, Patch, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { BranchesService } from '../../branches/branches.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { ReqUser } from '../../../common/decorators/user.decorator';

@Controller('branch-admin/branch')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@Auth([AdminRole.BRANCH_ADMIN])
export class BranchAdminBranchController {
    constructor(private readonly branchesService: BranchesService) { }

    @Get()
    @HttpCode(HttpStatus.OK)
    async getMyBranch(@ReqUser() user: any) {
        return this.branchesService.findById(user.branchId);
    }

    @Patch()
    @HttpCode(HttpStatus.OK)
    async updateMyBranch(@ReqUser() user: any, @Body() updateDto: any) {
        return this.branchesService.update(user.branchId, updateDto);
    }

    @Patch('operational')
    @HttpCode(HttpStatus.OK)
    async updateOperational(@ReqUser() user: any, @Body() updateDto: any) {
        // You might want a specific service method for this if salon-service has a dedicated endpoint
        // For now, assuming update branch handles it
        return this.branchesService.update(user.branchId, updateDto);
    }
}
