import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { CustomersModule } from './modules/customers/customers.module';
import { BarbersModule } from './modules/barbers/barbers.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { ServicesModule } from './modules/services/services.module';
import { CustomerControllersModule } from './modules/customer-controllers/customer-controllers.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    AuthModule,
    CustomersModule,
    BarbersModule,
    BookingsModule,
    ServicesModule,
    CustomerControllersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }

