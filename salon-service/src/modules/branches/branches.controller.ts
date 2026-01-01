import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { BranchesService } from './branches.service';
import { CreateBranchDto, UpdateBranchDto, UpdateOperationalDto } from './dto/create-branch.dto';
import { Branch } from './schemas/branch.schema';

@Controller('branches')
export class BranchesController {
    constructor(private readonly branchesService: BranchesService) { }

    @Post()
    async create(@Body() createBranchDto: CreateBranchDto): Promise<Branch> {
        return this.branchesService.create(createBranchDto);
    }

    @Get()
    async findAll(): Promise<Branch[]> {
        return this.branchesService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Branch> {
        return this.branchesService.findOne(id);
    }

    @Patch(':id')
    async update(
        @Param('id') id: string,
        @Body() updateDto: UpdateBranchDto | UpdateOperationalDto,
    ): Promise<Branch> {
        return this.branchesService.update(id, updateDto);
    }

    @Delete(':id')
    async remove(@Param('id') id: string): Promise<any> {
        return this.branchesService.remove(id);
    }

    @Delete()
    async deleteAll(): Promise<void> {
        return this.branchesService.deleteAll();
    }
}
