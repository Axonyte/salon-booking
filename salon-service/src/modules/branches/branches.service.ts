import { Injectable, NotFoundException } from '@nestjs/common';
import { BranchesRepository } from './repositories/branches.repository';
import { Branch } from './schemas/branch.schema';

@Injectable()
export class BranchesService {
    constructor(private readonly branchesRepository: BranchesRepository) { }

    async create(createBranchDto: any): Promise<Branch> {
        return this.branchesRepository.create(createBranchDto);
    }

    async findAll(): Promise<Branch[]> {
        return this.branchesRepository.find({});
    }

    async findOne(id: string): Promise<Branch> {
        const branch = await this.branchesRepository.findById(id);
        if (!branch) {
            throw new NotFoundException(`Branch with ID ${id} not found`);
        }
        return branch;
    }

    async update(id: string, updateBranchDto: any): Promise<Branch> {
        const updatedBranch = await this.branchesRepository.update({ _id: id }, updateBranchDto);
        if (!updatedBranch) {
            throw new NotFoundException(`Branch with ID ${id} not found`);
        }
        return updatedBranch;
    }

    async remove(id: string): Promise<any> {
        const result = await this.branchesRepository.delete({ _id: id });
        if (result.deletedCount === 0) {
            throw new NotFoundException(`Branch with ID ${id} not found`);
        }
        return result;
    }

    async deleteAll(): Promise<void> {
        await this.branchesRepository.deleteMany({});
    }
}
