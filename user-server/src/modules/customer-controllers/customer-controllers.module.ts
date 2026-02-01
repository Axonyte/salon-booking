import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';
import { BranchesController } from './branches/branches.controller';
import { BranchesService } from './branches/branches.service';
import { BarbersController } from './barbers/barbers.controller';
import { BarbersService } from './barbers/barbers.service';
import { ServicesService } from './services/services.service';
import { GalleryService } from './gallery/gallery.service';
import { StorageController } from './storage/storage.controller';
import { StorageService } from './storage/storage.service';
import { BookingsModule } from '../bookings/bookings.module';
import { BookingsController } from './bookings/bookings.controller';

@Module({
    imports: [
        HttpModule,
        AuthModule,
        BookingsModule,
    ],
    controllers: [
        BranchesController,
        BarbersController,
        StorageController,
        BookingsController,
    ],
    providers: [
        BranchesService,
        BarbersService,
        ServicesService,
        GalleryService,
        StorageService,
    ],
})
export class CustomerControllersModule { }
