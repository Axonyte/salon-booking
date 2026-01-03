import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../../common/repositories/base.repository';
import { GalleryItem } from './schemas/gallery-item.schema';

@Injectable()
export class GalleryRepository extends BaseRepository<GalleryItem> {
    constructor(
        @InjectModel(GalleryItem.name)
        private galleryModel: Model<GalleryItem>,
    ) {
        super(galleryModel);
    }
}
