import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, ForbiddenException } from '@nestjs/common';
import { BarbersService } from './barbers.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';
import { ReqUser } from '../../common/decorators/user.decorator';
import { CreateBarberDto } from './dto/create-barber.dto';
import { UpdateBarberDto } from './dto/update-barber.dto';
import { Barber } from './schemas/barber.schema';

@Controller('barbers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BarbersController {
    constructor(private readonly barbersService: BarbersService) { }

    @Post()
    @Roles(UserRole.BRANCH_ADMIN)
    async create(@ReqUser() user: any, @Body() createBarberDto: CreateBarberDto): Promise<Barber> {
        if (!user.branchId) {
            throw new ForbiddenException('Branch Admin must have a branch assigned');
        }
        return this.barbersService.create({
            ...createBarberDto,
            branchId: user.branchId,
        });
    }

    @Get()
    @Roles(UserRole.SUPER_ADMIN, UserRole.BRANCH_ADMIN)
    async findAll(@ReqUser() user: any): Promise<Barber[]> {
        if (user.role === UserRole.SUPER_ADMIN) {
            return this.barbersService.findAll(); // Assuming this exists or I'll add it
        }

        if (!user.branchId) {
            throw new ForbiddenException('Branch Admin must have a branch assigned');
        }
        return this.barbersService.findByBranch(user.branchId);
    }

    @Get(':id')
    @Roles(UserRole.BRANCH_ADMIN)
    async findOne(@ReqUser() user: any, @Param('id') id: string): Promise<Barber> {
        return this.barbersService.findOne(id, user.branchId);
    }

    @Put(':id')
    @Roles(UserRole.BRANCH_ADMIN)
    async update(
        @ReqUser() user: any,
        @Param('id') id: string,
        @Body() updateBarberDto: UpdateBarberDto,
    ): Promise<Barber> {
        return this.barbersService.update(id, user.branchId, updateBarberDto);
    }

    @Delete(':id')
    @Roles(UserRole.BRANCH_ADMIN)
    async remove(@ReqUser() user: any, @Param('id') id: string) {
        return this.barbersService.delete(id, user.branchId);
    }
}
