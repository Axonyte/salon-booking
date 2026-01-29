import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, UserTypeGuard } from '../../auth/guards';
import { UserTypes } from '../../auth/decorators';
import { UserType } from '../../auth/auth.service';
import { BranchesService } from './branches.service';
import { BarbersService } from '../barbers/barbers.service';
import { ServicesService } from '../services/services.service';
import { GalleryService } from '../gallery/gallery.service';

@Controller('customer/branches')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@UserTypes(UserType.CUSTOMER)
export class BranchesController {
    constructor(
        private readonly branchesService: BranchesService,
        private readonly barbersService: BarbersService,
        private readonly servicesService: ServicesService,
        private readonly galleryService: GalleryService,
    ) { }

    @Get()
    async findAll() {
        return this.branchesService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.branchesService.findById(id);
    }

    @Get(':id/barbers')
    async findBarbers(@Param('id') id: string) {
        return this.barbersService.findByBranch(id);
    }

    @Get(':id/services')
    async findServices(@Param('id') id: string) {
        return this.servicesService.findByBranch(id);
    }

    @Get(':id/gallery')
    async findGallery(@Param('id') id: string) {
        return this.galleryService.findByBranch(id);
    }
}
