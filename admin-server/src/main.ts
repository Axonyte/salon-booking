import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const isProduction = configService.get<string>('NODE_ENV') === 'production';
  const branchAdminClientUrl = configService.get<string>('BRANCH_ADMIN_CLIENT_URL');
  const superAdminClientUrl = configService.get<string>('SUPER_ADMIN_CLIENT_URL');

  const allowedOrigins = [
    branchAdminClientUrl,
    superAdminClientUrl,
    !isProduction && 'http://localhost:3000',
    !isProduction && 'http://localhost:3001',
    !isProduction && 'http://localhost:3002',
  ].filter(Boolean) as string[];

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

  const port = configService.get<number>('PORT') || 3000;
  await app.listen(port, '0.0.0.0');
  console.log(`Application is running on: http://0.0.0.0:${port}`);
}
bootstrap();
