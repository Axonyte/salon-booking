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

    async findAll(filter: any = {}): Promise<GalleryItem[]> {
        return this.galleryRepository.find(filter);
    }

    async findById(id: string): Promise<GalleryItem> {
        const item = await this.galleryRepository.findById(id);
        if (!item) {
            throw new NotFoundException('Gallery item not found');
        }
        return item;
    }

    async create(createDto: any): Promise<GalleryItem> {
        return this.galleryRepository.create(createDto);
    }

    async update(id: string, updateDto: any): Promise<GalleryItem> {
        const item = await this.galleryRepository.update({ _id: id }, updateDto);
        if (!item) {
            throw new NotFoundException('Gallery item not found');
        }
        return item;
    }

    async delete(id: string): Promise<void> {
        const result = await this.galleryRepository.delete({ _id: id });
        if (result.deletedCount === 0) {
            throw new NotFoundException('Gallery item not found');
        }
    }


}
