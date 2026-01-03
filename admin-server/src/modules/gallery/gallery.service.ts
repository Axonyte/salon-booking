import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class GalleryService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'gallery');
    }

    async uploadPhoto(data: any, file: Express.Multer.File): Promise<any> {
        // 1. Upload to storage
        const subPath = data.branchId;
        const formData = new FormData();
        const blob = new Blob([new Uint8Array(file.buffer)], { type: file.mimetype });
        formData.append('file', blob, file.originalname);
        formData.append('subPath', subPath);

        const storageResponse = await lastValueFrom(
            this.httpService.post(`${this.baseUrl}/storage/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            })
        );

        const { imageKey } = storageResponse.data;

        // 2. Create gallery item
        // Saving image key for signed URL access
        const response = await lastValueFrom(
            this.httpService.post(this.fullUrl, {
                branchId: data.branchId,
                imageKey,
                order: data.order,
            })
        );
        return response.data;
    }


}
