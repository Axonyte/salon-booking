import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PackagesController } from './packages.controller';
import { PackagesService } from './packages.service';

@Module({
    imports: [
        HttpModule,
    ],
    controllers: [PackagesController],
    providers: [PackagesService],
    exports: [PackagesService],
})
export class PackagesModule { }
