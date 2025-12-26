import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { BranchesService } from './branches.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';

@Controller('branches')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BranchesController {
    constructor(private readonly branchesService: BranchesService) { }

    @Post()
    @Roles(UserRole.SUPER_ADMIN)
    async create(@Body() createBranchDto: any) {
        return this.branchesService.create(createBranchDto);
    }

    @Get()
    @Roles(UserRole.SUPER_ADMIN, UserRole.BRANCH_ADMIN)
    async findAll() {
        return this.branchesService.findAll();
    }

    @Get(':id')
    @Roles(UserRole.SUPER_ADMIN, UserRole.BRANCH_ADMIN)
    async findOne(@Param('id') id: string) {
        return this.branchesService.findOne(id);
    }

    @Patch(':id')
    @Roles(UserRole.SUPER_ADMIN)
    async update(@Param('id') id: string, @Body() updateBranchDto: any) {
        return this.branchesService.update(id, updateBranchDto);
    }

    @Delete(':id')
    @Roles(UserRole.SUPER_ADMIN)
    async remove(@Param('id') id: string) {
        return this.branchesService.remove(id);
    }
}
