import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { BranchesModule } from '../branches/branches.module';
import { BarbersModule } from '../barbers/barbers.module';
import { BookingsModule } from '../bookings/bookings.module';
import { ServicesModule } from '../services/services.module';
import { DashboardModule } from '../dashboard/dashboard.module';
import { PackagesModule } from '../packages/packages.module';
import { UsersModule } from '../users/users.module';
import { GalleryModule } from '../gallery/gallery.module';
import { PaymentsModule } from '../payments/payments.module';

import { SuperAdminBranchesController } from './controllers/super-admin-branches.controller';
import { SuperAdminBarbersController } from './controllers/super-admin-barbers.controller';
import { SuperAdminBookingsController } from './controllers/super-admin-bookings.controller';
import { SuperAdminServicesController } from './controllers/super-admin-services.controller';
import { SuperAdminDashboardController } from './controllers/super-admin-dashboard.controller';
import { SuperAdminPackagesController } from './controllers/super-admin-packages.controller';
import { SuperAdminUsersController } from './controllers/super-admin-users.controller';
import { SuperAdminGalleryController } from './controllers/super-admin-gallery.controller';
import { SuperAdminProfileController } from './controllers/super-admin-profile.controller';
import { SuperAdminPaymentsController } from './controllers/super-admin-payments.controller';
import { SuperAdminStorageController } from './controllers/super-admin-storage.controller';

@Module({
    imports: [
        HttpModule,
        BranchesModule,
        BarbersModule,
        BookingsModule,
        ServicesModule,
        DashboardModule,
        PackagesModule,
        UsersModule,
        GalleryModule,
        PaymentsModule,
    ],
    controllers: [
        SuperAdminBranchesController,
        SuperAdminBarbersController,
        SuperAdminBookingsController,
        SuperAdminServicesController,
        SuperAdminDashboardController,
        SuperAdminPackagesController,
        SuperAdminUsersController,
        SuperAdminGalleryController,
        SuperAdminProfileController,
        SuperAdminPaymentsController,
        SuperAdminStorageController,
    ],
})
export class SuperAdminModule { }
