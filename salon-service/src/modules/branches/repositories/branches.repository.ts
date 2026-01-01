import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Branch } from '../schemas/branch.schema';

@Injectable()
export class BranchesRepository extends BaseRepository<Branch> {
    constructor(
        @InjectModel(Branch.name)
        private branchModel: Model<Branch>,
    ) {
        super(branchModel);
    }
}
