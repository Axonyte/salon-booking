import { Injectable, NotFoundException } from '@nestjs/common';
import { PackagesRepository } from './repositories/packages.repository';
import { Package } from './schemas/package.schema';

@Injectable()
export class PackagesService {
    constructor(private readonly packagesRepository: PackagesRepository) { }

    async create(packageData: any): Promise<Package> {
        return this.packagesRepository.create(packageData);
    }

    async findAll(filter: any = {}): Promise<Package[]> {
        return this.packagesRepository.findAllWithServices(filter);
    }

    async findById(id: string): Promise<Package> {
        const pkg = await this.packagesRepository.findByIdWithServices(id);
        if (!pkg) {
            throw new NotFoundException('Package not found');
        }
        return pkg;
    }

    async update(id: string, updateData: any): Promise<Package> {
        const pkg = await this.packagesRepository.update({ _id: id }, updateData);
        if (!pkg) {
            throw new NotFoundException('Package not found');
        }
        return pkg;
    }

    async delete(id: string): Promise<void> {
        const result = await this.packagesRepository.delete({ _id: id });
        if (result.deletedCount === 0) {
            throw new NotFoundException('Package not found');
        }
    }

    async deleteAll(): Promise<void> {
        await this.packagesRepository.deleteMany({});
    }
}
