import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { BarbersService } from './barbers.service';
import { CreateBarberDto, UpdateBarberDto } from './dto/create-barber.dto';
import { Barber } from './schemas/barber.schema';

@Controller('barbers')
export class BarbersController {
    constructor(private readonly barbersService: BarbersService) { }

    @Post()
    async create(@Body() createBarberDto: CreateBarberDto): Promise<Barber> {
        return this.barbersService.create(createBarberDto);
    }

    @Get()
    async findAll(
        @Query('branchId') branchId?: string,
        @Query('email') email?: string,
        @Query('populate') populate?: string,
    ): Promise<Barber[]> {
        const filter: any = {};
        if (branchId) filter.branchId = branchId;
        if (email) filter.email = email;
        return this.barbersService.findAll(filter, populate === 'true');
    }

    @Get('email/:email')
    async findByEmail(
        @Param('email') email: string,
        @Query('includePassword') includePassword?: string
    ): Promise<Barber | null> {
        return this.barbersService.findByEmail(email, includePassword === 'true');
    }

    @Get('count')
    async count(@Query('branchId') branchId?: string): Promise<{ count: number }> {
        const filter: any = {};
        if (branchId) filter.branchId = branchId;
        const count = await this.barbersService.count(filter);
        return { count };
    }

    @Get(':id')
    async findById(
        @Param('id') id: string,
        @Query('includePassword') includePassword?: string,
        @Query('populate') populate?: string,
    ): Promise<Barber> {
        return this.barbersService.findById(id, includePassword === 'true', populate === 'true');
    }

    @Patch(':id')
    async update(
        @Param('id') id: string,
        @Body() updateBarberDto: UpdateBarberDto,
    ): Promise<Barber> {
        return this.barbersService.update(id, updateBarberDto);
    }

    @Delete(':id')
    async delete(@Param('id') id: string): Promise<void> {
        return this.barbersService.delete(id);
    }

    @Post(':id/reset-password')
    async resetPassword(
        @Param('id') id: string,
        @Body('password') password: string,
    ): Promise<Barber> {
        return this.barbersService.update(id, { password });
    }

    @Get(':id/availability')
    async getAvailability(
        @Param('id') id: string,
        @Query('date') date?: string,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string
    ) {
        return this.barbersService.getAvailability(id, { date, startDate, endDate });
    }

    @Delete()
    async deleteAll(): Promise<void> {
        return this.barbersService.deleteAll();
    }
}
