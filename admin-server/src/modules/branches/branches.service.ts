import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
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

    async update(id: string, updateBranchDto: any, user?: any): Promise<Branch> {
        // If it's a BRANCH_ADMIN, they can only update their own branch
        if (user && user.userType === 'ADMIN' && user.role === 'BRANCH_ADMIN') {
            if (user.branchId !== id) {
                throw new ForbiddenException('You can only update your own branch operational data.');
            }
            // For branch admins, we might want to restrict fields here if needed,
            // but the Controller already routes to specific updateOperational endpoint
            // or uses specific DTOs. For now, let's just perform the update.
        }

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
