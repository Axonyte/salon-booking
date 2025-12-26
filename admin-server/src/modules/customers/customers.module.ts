import { Module, Global } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Customer, CustomerSchema } from './schemas/customer.schema';
import { CustomersRepository } from './repositories/customers.repository';
import { CustomersService } from './customers.service';

@Global()
@Module({
    imports: [
        MongooseModule.forFeature([{ name: Customer.name, schema: CustomerSchema }]),
    ],
    providers: [CustomersService, CustomersRepository],
    exports: [CustomersService],
})
export class CustomersModule { }
