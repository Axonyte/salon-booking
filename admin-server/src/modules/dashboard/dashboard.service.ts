import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { BaseProxyService } from '../../common/services/base-proxy.service';

@Injectable()
export class DashboardService extends BaseProxyService {
    constructor(
        protected readonly httpService: HttpService,
        protected readonly configService: ConfigService,
    ) {
        super(httpService, configService, 'dashboard');
    }

    async getSuperAdminDashboard() {
        return this.getCustom('dashboard/super-admin');
    }

    async getGlobalReports(days?: number) {
        const d =
            days != null && Number.isFinite(days)
                ? Math.min(366, Math.max(1, Math.round(days)))
                : undefined;
        const params = d != null ? { days: String(d) } : undefined;
        return this.getCustom('dashboard/reports', params);
    }

    async getBranchReports(branchId: string, days?: number) {
        const d =
            days != null && Number.isFinite(days)
                ? Math.min(366, Math.max(1, Math.round(days)))
                : undefined;
        const params = d != null ? { days: String(d) } : undefined;
        return this.getCustom(`dashboard/reports/branch/${branchId}`, params);
    }

    async getBranchAdminDashboard(branchId: string) {
        return this.getCustom(`dashboard/branch-admin/${branchId}`);
    }

    async getBarberDashboard(barberId: string) {
        return this.getCustom(`dashboard/barber/${barberId}`);
    }

    async getCustomerDashboard(customerId: string) {
        return this.getCustom(`dashboard/customer/${customerId}`);
    }
}
