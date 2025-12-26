import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, ForbiddenException } from '@nestjs/common';
import { BarbersService } from './barbers.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../common/guards/user-type.guard';
import { UserType, AdminRole, Auth } from '../../common/decorators/user-type.decorator';
import { UserRole } from '../users/schemas/user.schema';
import { ReqUser } from '../../common/decorators/user.decorator';
import { CreateBarberDto } from './dto/create-barber.dto';
import { UpdateBarberDto } from './dto/update-barber.dto';
import { Barber } from './schemas/barber.schema';

@Controller('barbers')
@UseGuards(JwtAuthGuard, UserTypeGuard)
export class BarbersController {
    constructor(private readonly barbersService: BarbersService) { }

    @Post()
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.BRANCH_ADMIN] }])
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
    @Auth([
        { type: UserType.ADMIN, roles: [AdminRole.SUPER_ADMIN, AdminRole.BRANCH_ADMIN] },
        { type: UserType.BARBER }
    ])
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
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.BRANCH_ADMIN] }])
    async findOne(@ReqUser() user: any, @Param('id') id: string): Promise<Barber> {
        return this.barbersService.findOne(id, user.branchId);
    }

    @Put(':id')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.BRANCH_ADMIN] }])
    async update(
        @ReqUser() user: any,
        @Param('id') id: string,
        @Body() updateBarberDto: UpdateBarberDto,
    ): Promise<Barber> {
        return this.barbersService.update(id, user.branchId, updateBarberDto);
    }

    @Delete(':id')
    @Auth([{ type: UserType.ADMIN, roles: [AdminRole.BRANCH_ADMIN] }])
    async remove(@ReqUser() user: any, @Param('id') id: string) {
        return this.barbersService.delete(id, user.branchId);
    }
}
