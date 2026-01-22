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
      exceptionFactory: (errors) => {
        const { getTranslation } = require('./common/utils/translation.util');
        const formattedErrors = errors.map((err) => {
          const constraints = err.constraints || {};
          const field = err.property;

          // Try to translate each constraint
          const translatedMessages = Object.keys(constraints).map((key) => {
            // Map class-validator keys to our translation keys
            let translationKey = `VALIDATION.${key.toUpperCase()}`;

            // Special mappings
            const mapping: Record<string, string> = {
              isNotEmpty: 'VALIDATION.REQUIRED',
              isString: 'VALIDATION.MUST_BE_STRING',
              isNumber: 'VALIDATION.MUST_BE_NUMBER',
              isEmail: 'VALIDATION.EMAIL',
              minLength: 'VALIDATION.MIN_LENGTH',
              maxLength: 'VALIDATION.MAX_LENGTH',
              min: 'VALIDATION.MIN_VALUE',
              max: 'VALIDATION.MAX_VALUE',
              isMongoId: 'VALIDATION.INVALID_ID',
              isArray: 'VALIDATION.ARRAY_REQUIRED',
            };

            if (mapping[key]) translationKey = mapping[key];

            const translatedField = getTranslation(`FIELD.${field.toUpperCase()}`);
            const message = getTranslation(translationKey, {
              field: translatedField !== `FIELD.${field.toUpperCase()}`
                ? translatedField
                : field.charAt(0).toUpperCase() + field.slice(1),
              min: err.contexts?.[key]?.min || '',
              max: err.contexts?.[key]?.max || '',
            });


            return message === translationKey ? constraints[key] : message;
          });

          return {
            field: err.property,
            errors: translatedMessages,
          };
        });

        const { BadRequestException } = require('@nestjs/common');
        return new BadRequestException({
          statusCode: 400,
          message: formattedErrors[0]?.errors[0] || 'Validation failed',
          errors: formattedErrors,
        });
      },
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
