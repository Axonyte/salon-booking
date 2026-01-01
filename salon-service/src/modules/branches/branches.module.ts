import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BranchesController } from './branches.controller';
import { BranchesService } from './branches.service';
import { BranchesRepository } from './repositories/branches.repository';
import { Branch, BranchSchema } from './schemas/branch.schema';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: Branch.name, schema: BranchSchema }]),
    ],
    controllers: [BranchesController],
    providers: [BranchesService, BranchesRepository],
    exports: [BranchesService],
})
export class BranchesModule { }
