import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { BranchesService } from './branches.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { SuperAdminAccessGuard } from '../../common/guards/super-admin-access.guard';
import { SuperAdminAccess } from '../../common/decorators/super-admin-access.decorator';
import { AdminRole, Auth } from '../../common/decorators/user-type.decorator';
import { CreateBranchDto, UpdateBranchDto, UpdateOperationalDto } from './dto/create-branch.dto';

@Controller('branches')
@UseGuards(JwtAuthGuard, UserTypeGuard, SuperAdminAccessGuard)
export class BranchesController {
    constructor(private readonly branchesService: BranchesService) { }

    @Post()
    @SuperAdminAccess({ permission: 'branch_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async create(@Body() createBranchDto: CreateBranchDto): Promise<any> {
        return this.branchesService.create(createBranchDto);
    }

    @Get()
    @SuperAdminAccess({ permission: 'branch_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findAll(): Promise<any[]> {
        return this.branchesService.findAll();
    }

    @Get(':id')
    @SuperAdminAccess({ checkParamId: true, permission: 'branch_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async findOne(@Param('id') id: string): Promise<any> {
        return this.branchesService.findById(id);
    }

    @Patch(':id')
    @SuperAdminAccess({ checkParamId: true, permission: 'branch_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async update(
        @Param('id') id: string,
        @Body() updateBranchDto: UpdateBranchDto,
    ): Promise<any> {
        return this.branchesService.updateBranch(id, updateBranchDto);
    }

    @Patch(':id/operational')
    @SuperAdminAccess({ checkParamId: true, permission: 'branch_management' })
    @Auth([AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN])
    async updateOperational(
        @Param('id') id: string,
        @Body() updateOperationalDto: UpdateOperationalDto,
    ): Promise<any> {
        return this.branchesService.updateBranch(id, updateOperationalDto);
    }

    @Delete(':id')
    @SuperAdminAccess({ checkParamId: true, permission: 'branch_management' })
    @Auth([AdminRole.SUPER_ADMIN])
    async remove(@Param('id') id: string): Promise<void> {
        await this.branchesService.removeBranch(id);
    }
}
