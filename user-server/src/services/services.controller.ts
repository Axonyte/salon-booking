import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ServicesService } from './services.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('services')
@UseGuards(JwtAuthGuard)
export class ServicesController {
    constructor(private readonly servicesService: ServicesService) { }

    @Get()
    async findAll(@Query() query: any) {
        return this.servicesService.findAll(query);
    }

    @Get(':id')
    async findById(@Param('id') id: string) {
        return this.servicesService.findById(id);
    }
}
