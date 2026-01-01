import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ServicesController } from './services.controller';
import { ServicesService } from './services.service';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [
        HttpModule,
        ConfigModule,
    ],
    controllers: [ServicesController],
    providers: [ServicesService],
})
export class ServicesModule { }
