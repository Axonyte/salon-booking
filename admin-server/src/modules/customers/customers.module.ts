import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CustomersService } from './customers.service';
import { CustomersController } from './customers.controller';

@Module({
    imports: [HttpModule],
    providers: [CustomersService],
    controllers: [CustomersController],
    exports: [CustomersService],
})
export class CustomersModule { }
