import { Controller, Post, UseInterceptors, UploadedFile, Body, BadRequestException, Get, Query } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { StorageService } from './storage.service';

@Controller('storage')
export class StorageController {
    constructor(private readonly storageService: StorageService) { }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    async uploadFile(
        @UploadedFile() file: Express.Multer.File,
        @Body('subPath') subPath: string,
        @Body('fileName') fileName?: string,
        @Body('compress') compress?: string, // Boolean passed as string in multipart
    ) {
        if (!file) {
            throw new BadRequestException('File is required');
        }
        if (!subPath) {
            throw new BadRequestException('subPath is required');
        }

        const shouldCompress = compress === 'true';

        const result: any = await this.storageService.uploadFile(
            file,
            fileName, // Pass custom filename if provided 
            subPath,
            shouldCompress
        );
        return { imageKey: result.key, url: result.url };
    }

    @Post('signed-url')
    async getSignedUrlPost(@Body('key') key: string) {
        if (!key) {
            throw new BadRequestException('Key is required');
        }
        const url = await this.storageService.generateSignedUrl(key);
        return { url };
    }

    @Get('signed-url')
    async getSignedUrl(@Query('key') key: string) {
        if (!key) {
            throw new BadRequestException('Key is required');
        }
        const url = await this.storageService.generateSignedUrl(key);
        return { url };
    }
}
