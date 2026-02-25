import { Controller, Patch, Body, UseGuards, Param, Get, Query } from '@nestjs/common';
import { BarbersService } from './barbers.service';
import { JwtAuthGuard, UserTypeGuard } from '../auth/guards';
import { UserTypes, CurrentUser } from '../auth/decorators';
import { UserType } from '../auth/auth.service';
import { BarberUpdateProfileDto } from './dto/barber-update-profile.dto';

@Controller('barbers')
@UseGuards(JwtAuthGuard, UserTypeGuard)
export class BarbersController {
    constructor(private readonly barbersService: BarbersService) { }

    @Patch('profile')
    @UserTypes(UserType.BARBER)
    async updateProfile(
        @CurrentUser('sub') barberId: string,
        @Body() dto: BarberUpdateProfileDto,
    ) {
        return this.barbersService.updateProfile(barberId, dto);
    }

    @Patch(':id')
    @UserTypes(UserType.BARBER)
    async update(
        @Param('id') id: string,
        @Body() dto: BarberUpdateProfileDto,
    ) {
        return this.barbersService.updateProfile(id, dto);
    }

    @Get('email/:email')
    async findByEmail(@Param('email') email: string) {
        return this.barbersService.findByEmail(email);
    }

    @Get(':id/availability')
    async getAvailability(
        @Param('id') id: string,
        @Query() query: any,
    ) {
        return this.barbersService.getAvailability(id, query);
    }

    @Get(':id')
    async findById(@Param('id') id: string) {
        return this.barbersService.findById(id);
    }
}
