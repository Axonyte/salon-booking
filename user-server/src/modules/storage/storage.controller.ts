import { Controller, Get, Post, Query, UseGuards, UseInterceptors, UploadedFile, Body, Headers, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/guards';
import { StorageService } from './storage.service';

@Controller('storage')
@UseGuards(JwtAuthGuard)
export class StorageController {
    constructor(private readonly storageService: StorageService) { }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    async uploadFile(
        @UploadedFile() file: Express.Multer.File,
        @Body('subPath') subPath: string,
        @Body('fileName') fileName?: string,
    ) {
        if (file) {
            console.log('[StorageController] file details:', {
                originalname: file.originalname,
                mimetype: file.mimetype,
                size: file.size
            });
        }

        if (!file) {
            throw new BadRequestException('File is required');
        }
        return this.storageService.uploadFile(file, subPath, fileName);
    }

    @Get('signed-url')
    async getSignedUrl(@Query('key') key: string) {
        return this.storageService.getSignedUrl(key);
    }
}
