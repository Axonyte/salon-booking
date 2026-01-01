import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceDto, UpdateServiceDto } from './dto/create-service.dto';
import { Service } from './schemas/service.schema';

@Controller('services')
export class ServicesController {
    constructor(private readonly servicesService: ServicesService) { }

    @Post()
    async create(@Body() createServiceDto: CreateServiceDto): Promise<Service> {
        return this.servicesService.create(createServiceDto);
    }

    @Get()
    async findAll(
        @Query('branchId') branchId?: string,
        @Query('isGlobal') isGlobal?: string,
    ): Promise<Service[]> {
        const filter: any = {};
        if (branchId) {
            filter.$or = [
                { isGlobal: true },
                { branchId: branchId }
            ];
        } else if (isGlobal === 'true') {
            filter.isGlobal = true;
        }
        return this.servicesService.findAll(filter);
    }

    @Get(':id')
    async findById(@Param('id') id: string): Promise<Service> {
        return this.servicesService.findById(id);
    }

    @Patch(':id')
    async update(
        @Param('id') id: string,
        @Body() updateServiceDto: UpdateServiceDto,
    ): Promise<Service> {
        return this.servicesService.update(id, updateServiceDto);
    }

    @Delete(':id')
    async delete(@Param('id') id: string): Promise<void> {
        return this.servicesService.delete(id);
    }

    @Delete()
    async deleteAll(): Promise<void> {
        return this.servicesService.deleteAll();
    }
}
