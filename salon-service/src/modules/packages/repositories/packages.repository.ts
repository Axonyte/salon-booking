import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Package } from '../schemas/package.schema';

@Injectable()
export class PackagesRepository extends BaseRepository<Package> {
    constructor(
        @InjectModel(Package.name)
        private packageModel: Model<Package>,
    ) {
        super(packageModel);
    }

    async findAllWithServices(filter: any = {}): Promise<Package[]> {
        return this.model.find(filter).populate('services').exec();
    }

    async findByIdWithServices(id: string): Promise<Package | null> {
        return this.model.findById(id).populate('services').exec();
    }
}
