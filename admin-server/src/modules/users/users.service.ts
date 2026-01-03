import { HttpService } from '@nestjs/axios';
import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom } from 'rxjs';
import { BaseProxyService } from '../../common/services/base-proxy.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'admins');
    }

    async create(data: any): Promise<any> {
        if (data.password) {
            data.password = await bcrypt.hash(data.password, 10);
        }
        return super.create(data);
    }

    override async update(id: string, data: any): Promise<any> {
        if (data.password) {
            data.password = await bcrypt.hash(data.password, 10);
        }
        return super.update(id, data);
    }

    async findByEmail(email: string): Promise<any> {
        return this.getCustom(`admins/email/${email}`);
    }

    async findAllSuperAdmins(): Promise<any[]> {
        return this.findAll({ role: 'SUPER_ADMIN' });
    }

    async findAllBranchAdmins(): Promise<any[]> {
        return this.findAll({ role: 'BRANCH_ADMIN' });
    }

    async changePassword(id: string, dto: any): Promise<void> {
        await this.update(id, dto);
    }

    async getPermissions(): Promise<any> {
        const permissions = await this.getCustom('admins/permissions');
        // Transform string array into Permission objects for frontend
        const permissionDetails: Record<string, { label: string; description: string }> = {
            dashboard: { label: 'Dashboard', description: 'View dashboard analytics' },
            branches: { label: 'Branch Management', description: 'Create and manage branches' },
            services: { label: 'Service Management', description: 'Manage salon services' },
            packages: { label: 'Package Management', description: 'Manage service packages' },
            barbers: { label: 'Barber Management', description: 'Manage barber profiles' },
            bookings: { label: 'Booking Management', description: 'View and manage bookings' },
            admins: { label: 'Admin Management', description: 'Manage branch admins' },
            super_admins: { label: 'Super Admin Management', description: 'Manage super admins' },
            reports: { label: 'Reports', description: 'View reports and analytics' },
            settings: { label: 'Settings', description: 'Manage system settings' },
            gallery: { label: 'Gallery', description: 'Manage media gallery' },
            invoices: { label: 'Invoices', description: 'Manage invoices' },
            notifications: { label: 'Notifications', description: 'Send notifications' },
        };

        const formattedPermissions = (permissions as string[]).map((key: string) => ({
            key,
            label: permissionDetails[key]?.label || key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
            description: permissionDetails[key]?.description || `Access to ${key.replace(/_/g, ' ')}`,
        }));

        return { permissions: formattedPermissions };
    }

    async uploadFile(
        file: Express.Multer.File,
        subPath: string,
        options: { fileName?: string; compress?: boolean } = {}
    ): Promise<{ imageKey: string; url: string }> {
        const formData = new FormData();
        const blob = new Blob([new Uint8Array(file.buffer)], { type: file.mimetype });
        formData.append('file', blob, file.originalname);
        formData.append('subPath', subPath);

        if (options.fileName) {
            formData.append('fileName', options.fileName);
        }

        if (options.compress) {
            formData.append('compress', 'true');
        }

        const response = await lastValueFrom(
            this.httpService.post(`${this.baseUrl}/storage/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            })
        );
        return response.data;
    }
}

