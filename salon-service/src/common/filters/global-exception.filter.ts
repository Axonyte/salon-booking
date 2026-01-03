import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { Response } from 'express';

interface MongoError extends Error {
    code?: number;
    keyPattern?: Record<string, any>;
    keyValue?: Record<string, any>;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(GlobalExceptionFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let message: string | string[] = 'Internal server error';

        // Handle HTTP exceptions (includes NestJS built-in exceptions)
        if (exception instanceof HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();

            if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
                message = (exceptionResponse as any).message || exception.message;
            } else {
                message = exceptionResponse as string;
            }
        }
        // Handle MongoDB duplicate key error (code 11000)
        else if (this.isMongoError(exception) && exception.code === 11000) {
            status = HttpStatus.CONFLICT;
            const field = Object.keys(exception.keyPattern || {})[0] || 'field';
            const capitalizedField = field.charAt(0).toUpperCase() + field.slice(1);
            message = `${capitalizedField} already in use`;
        }
        // Handle MongoDB validation errors
        else if (exception instanceof Error && exception.name === 'ValidationError') {
            status = HttpStatus.BAD_REQUEST;
            message = exception.message;
        }
        // Handle MongoDB CastError (invalid ObjectId)
        else if (exception instanceof Error && exception.name === 'CastError') {
            status = HttpStatus.BAD_REQUEST;
            message = 'Invalid ID format';
        }
        // Handle generic errors
        else if (exception instanceof Error) {
            message = exception.message;
            this.logger.error(`Unhandled error: ${exception.message}`, exception.stack);
        }

        response.status(status).json({
            statusCode: status,
            message: message,
            error: HttpStatus[status],
            timestamp: new Date().toISOString(),
        });
    }

    private isMongoError(error: unknown): error is MongoError {
        return error instanceof Error && 'code' in error;
    }
}
