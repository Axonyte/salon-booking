import { Module, Logger } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { BranchesModule } from './modules/branches/branches.module';
import { SeedingModule } from './modules/seeding/seeding.module';
import { BarbersModule } from './modules/barbers/barbers.module';
import { ServicesModule } from './modules/services/services.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_DATABASE_URL'),
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 10000,
        connectionFactory: (connection) => {
          const logger = new Logger('MongooseModule');

          connection.on('connected', () => {
            logger.log('Successfully connected to MongoDB');
          });

          connection.on('error', (error) => {
            logger.error(`MongoDB connection error: ${error.message}`);
          });

          connection.on('disconnected', () => {
            logger.warn('MongoDB disconnected');
          });

          return connection;
        },
      }),
      inject: [ConfigService],
    }),
    UsersModule,
    AuthModule,
    BranchesModule,
    SeedingModule,
    BarbersModule,
    ServicesModule,
    BookingsModule,
    PaymentsModule,
    DashboardModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
