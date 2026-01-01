import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Customer } from '../schemas/customer.schema';

@Injectable()
export class CustomersRepository extends BaseRepository<Customer> {
    constructor(
        @InjectModel(Customer.name)
        private customerModel: Model<Customer>,
    ) {
        super(customerModel);
    }

    async count(filter: any): Promise<number> {
        return this.model.countDocuments(filter).exec();
    }
}
