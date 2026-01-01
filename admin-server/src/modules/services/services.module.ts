import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ServicesService } from './services.service';

@Module({
    imports: [
        HttpModule,
    ],
    controllers: [],
    providers: [ServicesService],
    exports: [ServicesService],
})
export class ServicesModule { }
