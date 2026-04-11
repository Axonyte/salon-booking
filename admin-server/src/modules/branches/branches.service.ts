import { HttpService } from '@nestjs/axios';
import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class BranchesService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'branches');
    }

    async updateBranch(id: string, updateBranchDto: any): Promise<any> {
        return this.update(id, updateBranchDto);
    }

    async uploadCoverImage(branchId: string, file: Express.Multer.File): Promise<any> {
        if (!file) {
            throw new BadRequestException('File is required');
        }
        const formData = new FormData();
        const blob = new Blob([new Uint8Array(file.buffer)], { type: file.mimetype });
        formData.append('file', blob, file.originalname);
        formData.append('subPath', `branch-covers/${branchId}`);

        const storageResponse = await lastValueFrom(
            this.httpService.post(`${this.baseUrl}/storage/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            }),
        );
        const { imageKey } = storageResponse.data as { imageKey: string };
        return this.update(branchId, { coverImageKey: imageKey });
    }

    async removeBranch(id: string): Promise<any> {
        return this.delete(id);
    }

    async deleteAllBranches(): Promise<void> {
        await this.httpService.delete(`${this.fullUrl}`).toPromise();
    }
}
