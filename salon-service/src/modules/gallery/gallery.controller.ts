import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { GalleryService } from './gallery.service';

@Controller('gallery')
export class GalleryController {
    constructor(private readonly galleryService: GalleryService) { }

    @Post()
    create(@Body() createDto: any) {
        return this.galleryService.create(createDto);
    }

    @Get()
    findAll(@Query() filter: any) {
        return this.galleryService.findAll(filter);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.galleryService.findById(id);
    }



    @Patch(':id')
    update(@Param('id') id: string, @Body() updateDto: any) {
        return this.galleryService.update(id, updateDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.galleryService.delete(id);
    }

    @Delete()
    removeAll() {
        return this.galleryService.deleteAll();
    }
}
