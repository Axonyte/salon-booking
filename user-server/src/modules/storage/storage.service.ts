import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';
import * as FormData from 'form-data';
// @ts-ignore
const FormDataClass = FormData.default || FormData;
import { lastValueFrom } from 'rxjs';

@Injectable()
export class StorageService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'storage');
    }

    async getSignedUrl(key: string) {
        return this.getCustom(`storage/signed-url`, { key });
    }

    async uploadFile(file: Express.Multer.File, subPath: string, fileName?: string) {
        const formData = new FormDataClass();
        formData.append('file', file.buffer, {
            filename: file.originalname,
            contentType: file.mimetype,
        });
        formData.append('subPath', subPath);
        if (fileName) formData.append('fileName', fileName);

        try {
            const response = await lastValueFrom(
                this.httpService.post(`${this.baseUrl}/storage/upload`, formData, {
                    headers: formData.getHeaders(),
                }),
            );
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }
}
