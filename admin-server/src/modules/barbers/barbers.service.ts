import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';
import { BranchesService } from '../branches/branches.service';

@Injectable()
export class BarbersService extends BaseProxyService {
    constructor(
        httpService: HttpService,
        configService: ConfigService,
        private readonly branchesService: BranchesService,
    ) {
        super(httpService, configService, 'barbers');
    }

    async findAllByBranch(branchId?: string): Promise<any[]> {
        const params = branchId ? { branchId } : {};
        const barbers = await this.findAll(params);

        if (!barbers || !Array.isArray(barbers)) return [];

        // Enrich with branch data
        const branches = await this.branchesService.findAll();
        const branchMap = new Map((branches || []).map((b: any) => [b.id || b._id, b]));

        return barbers.map(barber => ({
            ...barber,
            branch: branchMap.get(barber.branchId || barber.branch_id) || null
        }));
    }

    async findByIdWithEnrichment(id: string): Promise<any> {
        const barber = await this.findById(id);
        if (!barber) return null;

        const branchId = barber.branchId || barber.branch_id;
        if (branchId) {
            try {
                barber.branch = await this.branchesService.findById(branchId);
            } catch (e) {
                console.error(`Failed to fetch branch ${branchId} for barber ${id}`);
            }
        }

        return barber;
    }

    async getAvailability(id: string, params: any): Promise<any> {
        return this.getCustom(`barbers/${id}/availability`, params);
    }

    async resetPassword(id: string, password: string): Promise<any> {
        try {
            const response = await this.httpService.post(`${this.fullUrl}/${id}/reset-password`, { password }).toPromise();
            return response?.data;
        } catch (error) {
            this.handleError(error);
        }
    }
}
