import { Injectable } from '@nestjs/common';
import { UsersRepository } from './repositories/users.repository';
import { User } from './schemas/user.schema';
import { hashPassword } from '../../utils/password.util';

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
}
