import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Service } from '../schemas/service.schema';

@Injectable()
export class ServicesRepository extends BaseRepository<Service> {
    constructor(
        @InjectModel(Service.name)
        private serviceModel: Model<Service>,
    ) {
        super(serviceModel);
    }
}
