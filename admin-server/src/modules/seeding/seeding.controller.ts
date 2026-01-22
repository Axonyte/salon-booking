import { Controller, Post } from '@nestjs/common';
import { SeedingService } from './seeding.service';
import { getTranslation } from '../../common/utils/translation.util';

@Controller('seed')
export class SeedingController {
    constructor(private readonly seedingService: SeedingService) { }

    @Post()
    async seed() {
        await this.seedingService.seed();
        return { message: getTranslation('SUCCESS.SEEDING_COMPLETED') };
    }
}

