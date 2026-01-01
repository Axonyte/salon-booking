import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { BarbersService } from './barbers.service';

@Module({
    imports: [HttpModule],
    controllers: [],
    providers: [BarbersService],
    exports: [BarbersService],
})
export class BarbersModule { }
