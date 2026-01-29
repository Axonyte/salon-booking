import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, UserTypeGuard } from '../../auth/guards';
import { UserTypes } from '../../auth/decorators';
import { UserType } from '../../auth/auth.service';
import { StorageService } from './storage.service';

@Controller('customer/storage')
@UseGuards(JwtAuthGuard, UserTypeGuard)
@UserTypes(UserType.CUSTOMER)
export class StorageController {
    constructor(private readonly storageService: StorageService) { }

    @Get('signed-url')
    async getSignedUrl(@Query('key') key: string) {
        return this.storageService.getSignedUrl(key);
    }
}
