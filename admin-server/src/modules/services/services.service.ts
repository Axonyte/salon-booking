import { Injectable, NotFoundException } from '@nestjs/common';
import { ServicesRepository } from './repositories/services.repository';
import { Service } from './schemas/service.schema';

@Injectable()
export class ServicesService {
    constructor(private readonly servicesRepository: ServicesRepository) { }

    async create(serviceData: any): Promise<Service> {
        return this.servicesRepository.create(serviceData);
    }

    async findAllForBranch(branchId: string | null): Promise<Service[]> {
        // Return global services OR services specific to this branch
        return this.servicesRepository.find({
            $or: [
                { isGlobal: true },
                { branchId: branchId }
            ]
        });
    }

    async findById(id: string): Promise<Service> {
        const service = await this.servicesRepository.findById(id);
        if (!service) {
            throw new NotFoundException('Service not found');
        }
        return service;
    }

    async update(id: string, updateData: any): Promise<Service> {
        const service = await this.servicesRepository.update({ _id: id }, updateData);
        if (!service) {
            throw new NotFoundException('Service not found');
        }
        return service;
    }

    async delete(id: string): Promise<void> {
        const result = await this.servicesRepository.delete({ _id: id });
        if (result.deletedCount === 0) {
            throw new NotFoundException('Service not found');
        }
    }

    async deleteAll(): Promise<void> {
        await this.servicesRepository.deleteMany({});
    }
}
