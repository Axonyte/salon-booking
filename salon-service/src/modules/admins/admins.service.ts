import { Injectable, NotFoundException } from '@nestjs/common';
import { AdminsRepository } from './repositories/admins.repository';
import { Admin, AdminPermission } from './schemas/admin.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminsService {
    constructor(private readonly adminsRepository: AdminsRepository) { }

    async create(adminData: any): Promise<Admin> {
        if (adminData.password) {
            adminData.password = await bcrypt.hash(adminData.password, 10);
        }
        return this.adminsRepository.create(adminData);
    }

    async findAll(filter: any = {}): Promise<Admin[]> {
        return this.adminsRepository.find(filter);
    }

    async findById(id: string): Promise<Admin> {
        const admin = await this.adminsRepository.findById(id);
        if (!admin) {
            throw new NotFoundException('Admin not found');
        }
        return admin;
    }

    async findByEmail(email: string): Promise<Admin | null> {
        return this.adminsRepository.findOne({ email });
    }

    async update(id: string, updateData: any): Promise<Admin> {
        if (updateData.password) {
            updateData.password = await bcrypt.hash(updateData.password, 10);
        }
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
