import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { BranchesService } from '../../branches/branches.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';

@Controller('super-admin/branches')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
@Auth([AdminRole.SUPER_ADMIN])
export class SuperAdminBranchesController {
    constructor(private readonly branchesService: BranchesService) { }

    @Post()
    @SuperAdminAccess({ permission: 'branches' })
    async create(@Body() createBranchDto: any) {
        return this.branchesService.create(createBranchDto);
    }

    @Get()
    @SuperAdminAccess({ permission: 'branches' })
    async findAll() {
        return this.branchesService.findAll();
    }

    @Get(':id')
    @SuperAdminAccess({ permission: 'branches' })
    async findOne(@Param('id') id: string) {
        return this.branchesService.findById(id);
    }

    @Patch(':id')
    @SuperAdminAccess({ permission: 'branches' })
    async update(@Param('id') id: string, @Body() updateBranchDto: any) {
        return this.branchesService.updateBranch(id, updateBranchDto);
    }

    @Patch(':id/operational')
    @SuperAdminAccess({ permission: 'branches' })
    async updateOperational(@Param('id') id: string, @Body() updateOperationalDto: any) {
        return this.branchesService.updateBranch(id, updateOperationalDto);
    }

    @Delete(':id')
    @SuperAdminAccess({ permission: 'branches' })
    async remove(@Param('id') id: string) {
        return this.branchesService.removeBranch(id);
    }
}
