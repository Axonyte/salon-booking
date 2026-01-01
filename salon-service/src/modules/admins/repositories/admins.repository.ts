import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Admin } from '../schemas/admin.schema';

@Injectable()
export class AdminsRepository extends BaseRepository<Admin> {
    constructor(
        @InjectModel(Admin.name)
        private adminModel: Model<Admin>,
    ) {
        super(adminModel);
    }
}
