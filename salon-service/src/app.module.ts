import { Module, Logger } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BranchesModule } from './modules/branches/branches.module';
import { ServicesModule } from './modules/services/services.module';
import { PackagesModule } from './modules/packages/packages.module';
import { BarbersModule } from './modules/barbers/barbers.module';
import { CustomersModule } from './modules/customers/customers.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { AdminsModule } from './modules/admins/admins.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { StorageModule } from './modules/storage/storage.module';
import { GalleryModule } from './modules/gallery/gallery.module';
import { MailModule } from './modules/mail/mail.module';
import { OtpModule } from './modules/otp/otp.module';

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
          connection.on('connected', () => logger.log('Successfully connected to MongoDB'));
          connection.on('error', (error: any) => logger.error(`MongoDB connection error: ${error.message}`));
          connection.on('disconnected', () => logger.warn('MongoDB disconnected'));

          // Global Mongoose plugin to transform _id to id
          connection.plugin((schema: any) => {
            schema.set('toJSON', {
              virtuals: true,
              versionKey: false,
              transform: (doc: any, ret: any) => {
                if (ret._id) {
                  ret.id = ret._id.toString();
                }
                delete ret._id;
              },
            });
            schema.set('toObject', {
              virtuals: true,
              versionKey: false,
              transform: (doc: any, ret: any) => {
                if (ret._id) {
                  ret.id = ret._id.toString();
                }
                delete ret._id;
              },
            });
          });

          return connection;
        },
      }),
      inject: [ConfigService],
    }),
    BranchesModule,
    ServicesModule,
    PackagesModule,
    BarbersModule,
    CustomersModule,
    BookingsModule,
    PaymentsModule,
    AdminsModule,
    DashboardModule,
    StorageModule,
    GalleryModule,
    MailModule,
    OtpModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
