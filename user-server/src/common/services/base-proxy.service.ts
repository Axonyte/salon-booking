import { HttpService } from '@nestjs/axios';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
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

    async findById(id: string): Promise<any> {
        try {
            const response = await lastValueFrom(this.httpService.get(`${this.fullUrl}/${id}`));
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

    protected handleError(error: any) {
        if (error.response) {
            const status = error.response.status;
            const data = error.response.data;
            const message = data?.message || data || 'Error from salon-service';

            // Forward the error from salon-service with its actual status code
            throw new (require('@nestjs/common').HttpException)(message, status);
        }
        throw new InternalServerErrorException('Salon service unavailable');
    }
}
