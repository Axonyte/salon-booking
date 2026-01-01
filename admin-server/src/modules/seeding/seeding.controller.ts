import { Controller, Post } from '@nestjs/common';
import { SeedingService } from './seeding.service';

@Controller('seed')
export class SeedingController {
    constructor(private readonly seedingService: SeedingService) { }

    @Post()
    async seed() {
        await this.seedingService.seed();
        return { message: 'Seeding completed successfully' };
    }
}
