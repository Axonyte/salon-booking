import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { PackagesService } from './packages.service';
import { CreatePackageDto, UpdatePackageDto } from './dto/create-package.dto';
import { Package } from './schemas/package.schema';

@Controller('packages')
export class PackagesController {
    constructor(private readonly packagesService: PackagesService) { }

    @Post()
    async create(@Body() createPackageDto: CreatePackageDto): Promise<Package> {
        return this.packagesService.create(createPackageDto);
    }

    @Get()
    async findAll(
        @Query('branchId') branchId?: string,
        @Query('isGlobal') isGlobal?: string,
    ): Promise<Package[]> {
        const filter: any = {};
        if (branchId) {
            filter.$or = [
                { isGlobal: true },
                { branchId: branchId }
            ];
        } else if (isGlobal === 'true') {
            filter.isGlobal = true;
        }
        return this.packagesService.findAll(filter);
    }

    @Get(':id')
    async findById(@Param('id') id: string): Promise<Package> {
        return this.packagesService.findById(id);
    }

    @Patch(':id')
    async update(
        @Param('id') id: string,
        @Body() updateDto: UpdatePackageDto,
    ): Promise<Package> {
        return this.packagesService.update(id, updateDto);
    }

    @Delete(':id')
    async delete(@Param('id') id: string): Promise<void> {
        return this.packagesService.delete(id);
    }

    @Delete()
    async deleteAll(): Promise<void> {
        return this.packagesService.deleteAll();
    }
}
