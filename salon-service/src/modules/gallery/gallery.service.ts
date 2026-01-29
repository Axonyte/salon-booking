import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { GalleryItem } from './schemas/gallery-item.schema';
import { GalleryRepository } from './gallery.repository';

import { StorageService } from '../storage/storage.service';

@Injectable()
export class GalleryService {
    constructor(
        @InjectModel(GalleryItem.name)
        private galleryModel: Model<GalleryItem>,
        private galleryRepository: GalleryRepository,
        private storageService: StorageService,
    ) { }

    async findAll(filter: any = {}): Promise<any[]> {
        const items = await this.galleryRepository.find(filter);
        return Promise.all(items.map(async item => ({
            ...item.toJSON(),
            src: await this.storageService.generateSignedUrl(item.imageKey)
        })));
    }

    async findById(id: string): Promise<any> {
        const item = await this.galleryRepository.findById(id);
        if (!item) {
            throw new NotFoundException('Gallery item not found');
        }
        return {
            ...item.toJSON(),
            src: await this.storageService.generateSignedUrl(item.imageKey)
        };
    }

    async create(createDto: any): Promise<any> {
        const item = await this.galleryRepository.create(createDto);
        return {
            ...item.toJSON(),
            src: this.storageService.getPublicUrl(item.imageKey)
        };
    }

    async update(id: string, updateDto: any): Promise<any> {
        const item = await this.galleryRepository.update({ _id: id }, updateDto);
        if (!item) {
            throw new NotFoundException('Gallery item not found');
        }
        return {
            ...item.toJSON(),
            src: this.storageService.getPublicUrl(item.imageKey)
        };
    }

    async delete(id: string): Promise<void> {
        const result = await this.galleryRepository.delete({ _id: id });
        if (result.deletedCount === 0) {
            throw new NotFoundException('Gallery item not found');
        }
    }

    async deleteAll(): Promise<void> {
        await this.galleryRepository.deleteMany({});
    }

}
