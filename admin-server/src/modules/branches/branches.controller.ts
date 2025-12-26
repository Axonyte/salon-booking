import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { BranchesService } from './branches.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { UserType, AdminRole, Auth } from '../../common/decorators/user-type.decorator';
import { CreateBranchDto, UpdateBranchDto, UpdateOperationalDto } from './dto/create-branch.dto';
import { Branch } from './schemas/branch.schema';

@Controller('branches')
@UseGuards(JwtAuthGuard, UserTypeGuard)
export class BranchesController {
    constructor(private readonly branchesService: BranchesService) { }

    @Post()
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN] }])
    async create(@Body() createBranchDto: CreateBranchDto): Promise<Branch> {
        return this.branchesService.create(createBranchDto);
    }

    @Get()
    @Auth([
        { type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN] },
        { type: UserType.BARBER },
        { type: UserType.CUSTOMER }
    ])
    async findAll(): Promise<Branch[]> {
        return this.branchesService.findAll();
    }

    @Get(':id')
    @Auth([
        { type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN] },
        { type: UserType.BARBER },
        { type: UserType.CUSTOMER }
    ])
    async findOne(@Param('id') id: string): Promise<Branch> {
        return this.branchesService.findOne(id);
    }

    @Patch(':id')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN] }])
    async update(
        @Param('id') id: string,
        @Body() updateBranchDto: UpdateBranchDto,
        @Req() req: any,
    ): Promise<Branch> {
        return this.branchesService.update(id, updateBranchDto, req.user);
    }

    @Patch(':id/operational')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN] }])
    async updateOperational(
        @Param('id') id: string,
        @Body() updateOperationalDto: UpdateOperationalDto,
        @Req() req: any,
    ): Promise<Branch> {
        return this.branchesService.update(id, updateOperationalDto, req.user);
    }

    @Delete(':id')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN] }])
    async remove(@Param('id') id: string): Promise<void> {
        await this.branchesService.remove(id);
    }
}
