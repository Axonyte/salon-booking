import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const { json, urlencoded } = require('express');
  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ extended: true, limit: '50mb' }));

  const isProduction = configService.get<string>('NODE_ENV') === 'production';
  const adminServerUrl = configService.get<string>('ADMIN_SERVER_URL') || 'http://localhost:3001';
  const userServerUrl = configService.get<string>('USER_SERVER_URL') || 'http://localhost:3002';

  const allowedOrigins = [
    adminServerUrl,
    userServerUrl,
    !isProduction && 'http://localhost:3000',
    !isProduction && 'http://localhost:3001',
    !isProduction && 'http://localhost:3002',
  ].filter(Boolean) as string[];

  // Global exception filter for consistent error handling
  app.useGlobalFilters(new GlobalExceptionFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin: allowedOrigins,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  const port = configService.get<number>('PORT') || 3005;
  await app.listen(port, '0.0.0.0');
  console.log(`Salon Service (Internal) is running on: http://localhost:${port}`);
}
bootstrap();
