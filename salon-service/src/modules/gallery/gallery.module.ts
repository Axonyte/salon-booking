import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GalleryService } from './gallery.service';
import { GalleryController } from './gallery.controller';
import { GalleryItem, GalleryItemSchema } from './schemas/gallery-item.schema';
import { StorageModule } from '../storage/storage.module';
import { GalleryRepository } from './gallery.repository';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: GalleryItem.name, schema: GalleryItemSchema }]),
        StorageModule,
    ],
    controllers: [GalleryController],
    providers: [GalleryService, GalleryRepository],
    exports: [GalleryService],
})
export class GalleryModule { }
