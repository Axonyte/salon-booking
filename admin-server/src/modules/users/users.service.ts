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

    private transformAdmin(admin: any) {
        if (!admin) return admin;
        return {
            ...admin,
            id: admin.id || admin._id,
            branchId: admin.branchId || admin.branch_id,
        };
    }

    override async findById(id: string): Promise<any> {
        const user = await super.findById(id, { populate: 'true' });
        return this.transformAdmin(user);
    }

    async create(data: any): Promise<any> {
        if (data.password) {
            data.password = await bcrypt.hash(data.password, 10);
        }
        if (data.branchId) {
            data.branch_id = data.branchId;
            delete data.branchId;
        }
        return super.create(data);
    }

    override async update(id: string, data: any): Promise<any> {
        if (data.password) {
            data.password = await bcrypt.hash(data.password, 10);
        }
        if ('branchId' in data) {
            data.branch_id = data.branchId;
            delete data.branchId;
        }
        return super.update(id, data);
    }

    async findByEmail(email: string): Promise<any> {
        const user = await this.getCustom(`admins/email/${email}`);
        return this.transformAdmin(user);
    }

    async findAllSuperAdmins(): Promise<any[]> {
        const admins = await this.findAll({ role: 'SUPER_ADMIN' });
        return (admins || []).map(a => this.transformAdmin(a));
    }

    async findAllBranchAdmins(branchId?: string): Promise<any[]> {
        const params: any = { role: 'BRANCH_ADMIN', populate: 'true' };
        if (branchId) params.branchId = branchId;
        
        const admins = await this.findAll(params);
        return (admins || []).map(a => this.transformAdmin(a));
    }

    async changePassword(id: string, dto: any): Promise<void> {
        await this.update(id, dto);
    }

    async getPermissions(): Promise<any> {
        const permissions = await this.getCustom('admins/permissions');
        // Transform string array into Permission objects for frontend
        const permissionDetails: Record<string, { label: string; description: string }> = {
            dashboard: { label: 'Dashboard', description: 'View dashboard analytics' },
            branches: { label: 'Branches (Inc. Admins)', description: 'Manage branches and their administrators' },
            services: { label: 'Service Management', description: 'Manage salon services' },
            packages: { label: 'Package Management', description: 'Manage service packages' },
            super_admins: { label: 'Super Admin Management', description: 'Manage super admins' },
            branch_management: { label: 'Branch Specific Settings', description: 'Manage settings for specific branches' },
            branch_admins: { label: 'Branch Admins', description: 'Manage branch-level administrators' },
            bookings: { label: 'Booking Management', description: 'Manage all salon bookings' },
            customers: { label: 'Customer Management', description: 'View and manage customers' },
            invoices: { label: 'Invoice Management', description: 'Manage payments and invoices' },
            reports: { label: 'Reports & Analytics', description: 'View detailed business reports' },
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
