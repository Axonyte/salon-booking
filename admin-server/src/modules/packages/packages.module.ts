import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PackagesService } from './packages.service';

@Module({
    imports: [HttpModule],
    providers: [PackagesService],
    controllers: [],
    exports: [PackagesService],
})
export class PackagesModule { }
