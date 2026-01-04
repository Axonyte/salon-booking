import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const isProduction = configService.get<string>('NODE_ENV') === 'production';
  const branchAdminClientUrl = configService.get<string>('BRANCH_ADMIN_CLIENT_URL') || 'http://localhost:3001';
  const superAdminClientUrl = configService.get<string>('SUPER_ADMIN_CLIENT_URL') || 'http://localhost:3000';

  const allowedOrigins = [
    branchAdminClientUrl,
    superAdminClientUrl,
    // Dev environment origins
    !isProduction && 'http://localhost:3000',
    !isProduction && 'http://localhost:3001',
  ].filter(Boolean) as string[];

  app.use(cookieParser());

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

  const port = configService.get<number>('PORT') || 3002;
  await app.listen(port, '0.0.0.0');
  console.log(`Admin Server is running on: http://0.0.0.0:${port}`);
}
bootstrap();
