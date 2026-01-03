import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { GalleryService } from './gallery.service';

@Module({
    imports: [HttpModule],
    providers: [GalleryService],
    exports: [GalleryService],
})
export class GalleryModule { }
