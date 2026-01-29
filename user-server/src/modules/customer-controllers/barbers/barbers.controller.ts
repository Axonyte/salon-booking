import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, UserTypeGuard } from '../../auth/guards';
import { UserTypes } from '../../auth/decorators';
import { UserType } from '../../auth/auth.service';
import { BarbersService } from './barbers.service';
import { GalleryService } from '../gallery/gallery.service';

@Controller('customer/barbers')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@UserTypes(UserType.CUSTOMER)
export class BarbersController {
    constructor(
        private readonly barbersService: BarbersService,
        private readonly galleryService: GalleryService,
    ) { }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.barbersService.findById(id);
    }

    @Get(':id/gallery')
    async findGallery(@Param('id') id: string) {
        return this.galleryService.findByBarber(id);
    }
}
