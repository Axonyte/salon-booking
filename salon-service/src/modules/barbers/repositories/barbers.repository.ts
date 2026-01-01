import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Barber } from '../schemas/barber.schema';

@Injectable()
export class BarbersRepository extends BaseRepository<Barber> {
    constructor(
        @InjectModel(Barber.name)
        private barberModel: Model<Barber>,
    ) {
        super(barberModel);
    }

    async count(filter: any): Promise<number> {
        return this.model.countDocuments(filter).exec();
    }
}
