import { Injectable, NotFoundException } from '@nestjs/common';
import { AdminsRepository } from './repositories/admins.repository';
import { Admin, AdminPermission } from './schemas/admin.schema';
@Injectable()
export class AdminsService {
    constructor(
        private readonly adminsRepository: AdminsRepository,
    ) { }

    async create(adminData: any): Promise<Admin> {
        return this.adminsRepository.create(adminData);
    }

    async findAll(filter: any = {}, populate: boolean = false): Promise<Admin[]> {
        const mongoFilter = { ...filter };
        if (mongoFilter.branch_id) {
            mongoFilter.branchId = mongoFilter.branch_id;
            delete mongoFilter.branch_id;
        }

        const populateOptions = populate ? [{ path: 'branchId', model: 'Branch' }] : null;
        return this.adminsRepository.find(mongoFilter, undefined, undefined, populateOptions as any);
    }

    async findById(id: string, populate: boolean = false): Promise<Admin> {
        const populateOptions = populate ? [{ path: 'branchId', model: 'Branch' }] : null;
        const admin = await this.adminsRepository.findById(id, undefined, undefined, populateOptions as any);
        if (!admin) {
            throw new NotFoundException('Admin not found');
        }
        return admin;
    }

    async findByEmail(email: string): Promise<Admin | null> {
        return this.adminsRepository.findOne({ email });
    }

    async update(id: string, updateData: any): Promise<Admin> {
        const admin = await this.adminsRepository.update({ _id: id }, updateData);
        if (!admin) {
            throw new NotFoundException('Admin not found');
        }
        return admin;
    }

    async delete(id: string): Promise<void> {
        const result = await this.adminsRepository.delete({ _id: id });
        if (result.deletedCount === 0) {
            throw new NotFoundException('Admin not found');
        }
    }

    async deleteAll(): Promise<void> {
        await this.adminsRepository.deleteMany({});
    }

    async getPermissions(): Promise<string[]> {
        return Object.values(AdminPermission);
    }
}
