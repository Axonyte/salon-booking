import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { BranchesModule } from './modules/branches/branches.module';
import { SeedingModule } from './modules/seeding/seeding.module';
import { ServicesModule } from './modules/services/services.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { PackagesModule } from './modules/packages/packages.module';
import { BarbersModule } from './modules/barbers/barbers.module';
import { SuperAdminModule } from './modules/super-admin/super-admin.module';
import { GalleryModule } from './modules/gallery/gallery.module';
import { BranchAdminModule } from './modules/branch-admin/branch-admin.module';
import { CustomersModule } from './modules/customers/customers.module';
import { LanguageMiddleware } from './common/middleware/language.middleware';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    UsersModule,
    AuthModule,
    BranchesModule,
    SeedingModule,
    ServicesModule,
    BookingsModule,
    PaymentsModule,
    DashboardModule,
    PackagesModule,
    BarbersModule,
    SuperAdminModule,
    GalleryModule,
    BranchAdminModule,
    CustomersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LanguageMiddleware)
      .forRoutes('*');
  }
}
