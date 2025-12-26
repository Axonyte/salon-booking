import { Injectable, Logger } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { BranchesService } from '../branches/branches.service';
import { UserRole } from '../users/schemas/user.schema';

@Injectable()
export class SeedingService {
    private readonly logger = new Logger(SeedingService.name);

    constructor(
        private readonly usersService: UsersService,
        private readonly branchesService: BranchesService,
    ) { }

    async seed() {
        this.logger.log('Starting seeding process...');

        // 1. Create Super Admin
        const superAdminEmail = 'superadmin@salon.com';
        const existingSuperAdmin = await this.usersService.findByEmail(superAdminEmail);

        if (!existingSuperAdmin) {
            await this.usersService.create({
                name: 'Super Admin',
                email: superAdminEmail,
                password: 'password123',
                role: UserRole.SUPER_ADMIN,
            });
            this.logger.log('Super Admin created.');
        } else {
            this.logger.log('Super Admin already exists.');
        }

        // 2. Create Branches
        const branchData = [
            { name: 'Downtown Salon', location: '123 Main St, City Center', contactNumber: '555-0101' },
            { name: 'Westside Salon', location: '456 West Ave, Suburbia', contactNumber: '555-0102' },
        ];

        const seededBranches: any[] = [];
        for (const data of branchData) {
            let branch = (await this.branchesService.findAll()).find(b => b.name === data.name);
            if (!branch) {
                branch = await this.branchesService.create(data);
                this.logger.log(`Branch "${data.name}" created.`);
            } else {
                this.logger.log(`Branch "${data.name}" already exists.`);
            }
            seededBranches.push(branch);
        }

        // 3. Create Branch Admins and assign to branches
        const branchAdminData = [
            { name: 'Branch Admin 1', email: 'admin1@salon.com', password: 'password123', branchId: seededBranches[0]._id.toString() },
            { name: 'Branch Admin 2', email: 'admin2@salon.com', password: 'password123', branchId: seededBranches[1]._id.toString() },
        ];

        for (const data of branchAdminData) {
            const existingAdmin = await this.usersService.findByEmail(data.email);
            if (!existingAdmin) {
                await this.usersService.create({
                    ...data,
                    role: UserRole.BRANCH_ADMIN,
                });
                this.logger.log(`Branch Admin for "${data.email}" created and assigned to branch.`);
            } else {
                this.logger.log(`Branch Admin "${data.email}" already exists.`);
            }
        }

        this.logger.log('Seeding process completed.');
    }
}
