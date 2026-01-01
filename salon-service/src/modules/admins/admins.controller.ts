import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { AdminsService } from './admins.service';
import { Admin } from './schemas/admin.schema';

@Controller('admins')
export class AdminsController {
    constructor(private readonly adminsService: AdminsService) { }

    @Post()
    async create(@Body() createAdminDto: any): Promise<Admin> {
        return this.adminsService.create(createAdminDto);
    }

    @Get()
    async findAll(
        @Query('email') email?: string,
        @Query('role') role?: string,
    ): Promise<Admin[]> {
        const filter: any = {};
        if (email) filter.email = email;
        if (role) filter.role = role;
        return this.adminsService.findAll(filter);
    }

    @Get('email/:email')
    async findByEmail(@Param('email') email: string): Promise<Admin | null> {
        return this.adminsService.findByEmail(email);
    }

    @Get(':id')
    async findById(@Param('id') id: string): Promise<Admin> {
        return this.adminsService.findById(id);
    }

    @Patch(':id')
    async update(
        @Param('id') id: string,
        @Body() updateAdminDto: any,
    ): Promise<Admin> {
        return this.adminsService.update(id, updateAdminDto);
    }

    @Delete(':id')
    async delete(@Param('id') id: string): Promise<void> {
        return this.adminsService.delete(id);
    }

    @Delete()
    async deleteAll(): Promise<void> {
        return this.adminsService.deleteAll();
    }
}
