import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { BarbersService } from '../../barbers/barbers.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserTypeGuard } from '../../../common/guards/user-type.guard';
import { AdminRole, Auth } from '../../../common/decorators/user-type.decorator';
import { ReqUser } from '../../../common/decorators/user.decorator';

@Controller('branch-admin/barbers')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@Auth([AdminRole.BRANCH_ADMIN])
export class BranchAdminBarbersController {
    constructor(private readonly barbersService: BarbersService) { }

    @Get()
    @HttpCode(HttpStatus.OK)
    async findAll(@ReqUser() user: any) {
        return this.barbersService.findAllByBranch(user.branchId);
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    async findOne(@Param('id') id: string, @ReqUser() user: any) {
        const barber = await this.barbersService.findById(id);
        if (barber && barber.branchId !== user.branchId) {
            return null; // Or throw ForbiddenException, but simpler to return null/404 if not found for this branch
        }
        return barber;
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() createDto: any, @ReqUser() user: any) {
        // Force branchId to current admin's branch
        return this.barbersService.create({ ...createDto, branchId: user.branchId });
    }

    @Put(':id')
    @HttpCode(HttpStatus.OK)
    async update(@Param('id') id: string, @Body() updateDto: any, @ReqUser() user: any) {
        // Ensure barber belongs to this branch before updating
        const barber = await this.barbersService.findById(id);
        if (!barber || barber.branchId !== user.branchId) {
            throw new Error('Barber not found in your branch');
        }
        return this.barbersService.update(id, { ...updateDto, branchId: user.branchId });
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id') id: string, @ReqUser() user: any) {
        const barber = await this.barbersService.findById(id);
        if (!barber || barber.branchId !== user.branchId) {
            throw new Error('Barber not found in your branch');
        }
        return this.barbersService.delete(id);
    }

    @Post(':id/reset-password')
    @HttpCode(HttpStatus.OK)
    async resetPassword(@Param('id') id: string, @Body('password') password: string, @ReqUser() user: any) {
        const barber = await this.barbersService.findById(id);
        if (!barber || barber.branchId !== user.branchId) {
            throw new Error('Barber not found in your branch');
        }
        return this.barbersService.resetPassword(id, password);
    }
}
