import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { BranchesModule } from '../branches/branches.module';
import { BarbersModule } from '../barbers/barbers.module';
import { BookingsModule } from '../bookings/bookings.module';
import { ServicesModule } from '../services/services.module';
import { DashboardModule } from '../dashboard/dashboard.module';
import { UsersModule } from '../users/users.module';
import { PaymentsModule } from '../payments/payments.module';
import { PackagesModule } from '../packages/packages.module';

import { GalleryModule } from '../gallery/gallery.module';
import { BranchAdminDashboardController } from './controllers/branch-admin-dashboard.controller';
import { BranchAdminBarbersController } from './controllers/branch-admin-barbers.controller';
import { BranchAdminBookingsController } from './controllers/branch-admin-bookings.controller';
import { BranchAdminServicesController } from './controllers/branch-admin-services.controller';
import { BranchAdminProfileController } from './controllers/branch-admin-profile.controller';
import { BranchAdminPackagesController } from './controllers/branch-admin-packages.controller';
import { BranchAdminBranchController } from './controllers/branch-admin-branch.controller';
import { BranchAdminGalleryController } from './controllers/branch-admin-gallery.controller';
import { BranchAdminStorageController } from './controllers/branch-admin-storage.controller';

@Module({
    imports: [
        HttpModule,
        BranchesModule,
        BarbersModule,
        BookingsModule,
        ServicesModule,
        DashboardModule,
        UsersModule,
        PaymentsModule,
        PackagesModule,
        GalleryModule,
    ],
    controllers: [
        BranchAdminDashboardController,
        BranchAdminBarbersController,
        BranchAdminBookingsController,
        BranchAdminServicesController,
        BranchAdminProfileController,
        BranchAdminPackagesController,
        BranchAdminBranchController,
        BranchAdminGalleryController,
        BranchAdminStorageController,
    ],
})
export class BranchAdminModule { }
