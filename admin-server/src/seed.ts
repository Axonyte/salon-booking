import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SeedingService } from './modules/seeding/seeding.service';
import { Logger } from '@nestjs/common';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const seedingService = app.get(SeedingService);
    const logger = new Logger('SeedScript');

    try {
        await seedingService.seed();
        logger.log('Seeding successful');
    } catch (error) {
        logger.error('Seeding failed', error.stack);
    } finally {
        await app.close();
    }
}

bootstrap();
