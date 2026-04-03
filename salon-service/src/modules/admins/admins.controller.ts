import { Controller, Get, Post, Body, Patch, Param, Delete, Query, NotFoundException } from '@nestjs/common';
import { AdminsService } from './admins.service';

@Controller('admins')
export class AdminsController {
    constructor(private readonly adminsService: AdminsService) { }

    @Post()
    create(@Body() createDto: any) {
        return this.adminsService.create(createDto);
    }

    @Get()
    findAll(@Query() filter: any, @Query('populate') populate?: string) {
        return this.adminsService.findAll(filter, populate === 'true');
    }

    @Get('email/:email')
    async findByEmail(@Param('email') email: string) {
        const admin = await this.adminsService.findByEmail(email);
        if (!admin) throw new NotFoundException('Admin not found');
        return admin;
    }

    @Get('permissions')
    getPermissions() {
        return this.adminsService.getPermissions();
    }

    @Get(':id')
    findOne(@Param('id') id: string, @Query('populate') populate?: string) {
        return this.adminsService.findById(id, populate === 'true');
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateDto: any) {
        return this.adminsService.update(id, updateDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.adminsService.delete(id);
    }

    @Delete()
    removeAll() {
        return this.adminsService.deleteAll();
    }
}
