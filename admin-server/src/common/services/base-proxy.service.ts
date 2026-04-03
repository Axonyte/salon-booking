import { HttpService } from '@nestjs/axios';
import { Injectable, InternalServerErrorException, HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom } from 'rxjs';

@Injectable()
export abstract class BaseProxyService {
    protected readonly baseUrl: string;

    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
        protected readonly endpoint: string,
    ) {
        this.baseUrl = this.configService.get<string>('SALON_SERVICE_URL') as string;
        if (!this.baseUrl) {
            throw new Error('SALON_SERVICE_URL not defined in environment');
        }
    }

    protected get fullUrl() {
        return `${this.baseUrl}/${this.endpoint}`;
    }

    async findAll(params?: any): Promise<any> {
        try {
            const response = await lastValueFrom(this.httpService.get(this.fullUrl, { params }));
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async findById(id: string, params?: any): Promise<any> {
        try {
            const response = await lastValueFrom(this.httpService.get(`${this.fullUrl}/${id}`, { params }));
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async create(data: any): Promise<any> {
        try {
            const response = await lastValueFrom(this.httpService.post(this.fullUrl, data));
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async update(id: string, data: any): Promise<any> {
        try {
            const response = await lastValueFrom(this.httpService.patch(`${this.fullUrl}/${id}`, data));
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async delete(id: string): Promise<any> {
        try {
            const response = await lastValueFrom(this.httpService.delete(`${this.fullUrl}/${id}`));
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async deleteAll(): Promise<void> {
        try {
            await lastValueFrom(this.httpService.delete(this.fullUrl));
        } catch (error) {
            this.handleError(error);
        }
    }

    protected async getCustom(path: string, params?: any): Promise<any> {
        try {
            const response = await lastValueFrom(this.httpService.get(`${this.baseUrl}/${path}`, { params }));
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    protected async findOneByFilter(filter: any): Promise<any> {
        // First try to use findAll with filter
        const results = await this.findAll(filter);
        if (Array.isArray(results) && results.length > 0) {
            return results[0];
        }
        return null;
    }

    protected handleError(error: any) {
        console.error('Proxy Error:', error.message, error.response?.data);
        if (error.response) {
            const statusCode = error.response.status || 500;
            const errorData = error.response.data || 'Error from salon-service';

            // Re-throw with original status
            throw new HttpException(
                errorData,
                statusCode
            );
        }
        throw new InternalServerErrorException('Salon service unavailable: ' + error.message);
    }
}
