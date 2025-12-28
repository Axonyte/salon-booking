import { Injectable } from '@nestjs/common';
import { UsersRepository } from './repositories/users.repository';
import { User, UserRole } from './schemas/user.schema';
import { hashPassword } from '../utils/password.util';

@Injectable()
export class UsersService {
    constructor(private readonly usersRepository: UsersRepository) { }

    async findByEmail(email: string): Promise<User | null> {
        return this.usersRepository.findOne({ email });
    }

    async findById(id: string): Promise<User | null> {
        return this.usersRepository.findById(id);
    }

    async create(userData: any): Promise<User> {
        if (userData.password) {
            userData.password = await hashPassword(userData.password);
        }
        return this.usersRepository.create(userData);
    }

    async update(id: string, updateData: any): Promise<User | null> {
        if (updateData.password) {
            updateData.password = await hashPassword(updateData.password);
        }
        return this.usersRepository.update({ _id: id }, updateData);
    }

    async findAllBranchAdmins(): Promise<User[]> {
        return this.usersRepository.find({ role: UserRole.BRANCH_ADMIN });
    }

    async findBranchAdminByBranchId(branchId: string): Promise<User | null> {
        return this.usersRepository.findOne({ role: UserRole.BRANCH_ADMIN, branchId });
    }


    async changePassword(userId: string, changePasswordDto: { currentPassword: string; newPassword: string }): Promise<void> {
        const user = await this.findById(userId);
        if (!user) {
            throw new Error('User not found');
        }

        // Verify current password
        const bcrypt = require('bcrypt');
        const isPasswordValid = await bcrypt.compare(changePasswordDto.currentPassword, user.password);
        if (!isPasswordValid) {
            throw new Error('Current password is incorrect');
        }

        // Update to new password
        const hashedNewPassword = await hashPassword(changePasswordDto.newPassword);
        await this.usersRepository.update({ _id: userId }, { password: hashedNewPassword });
    }

    async deleteAll(): Promise<void> {
        await this.usersRepository.deleteMany({});
    }
}
