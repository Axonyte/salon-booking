import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { BarbersController } from './barbers.controller';
import { BarbersService } from './barbers.service';

@Module({
    imports: [HttpModule],
    controllers: [BarbersController],
    providers: [BarbersService],
    exports: [BarbersService],
})
export class BarbersModule { }
