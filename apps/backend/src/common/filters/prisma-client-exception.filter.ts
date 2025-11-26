import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaClientExceptionFilter implements ExceptionFilter {
    catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const message = exception.message.replace(/\n/g, '');

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let errorMessage = 'Internal server error';

        switch (exception.code) {
            case 'P2002': // Unique constraint failed
                status = HttpStatus.CONFLICT;
                errorMessage = `Unique constraint failed on the ${exception.meta?.target}`;
                break;
            case 'P2025': // Record not found
                status = HttpStatus.NOT_FOUND;
                errorMessage = 'Record not found';
                break;
            default:
                // Log other Prisma errors for debugging
                console.error('Prisma Error:', exception);
                break;
        }

        response.status(status).json({
            statusCode: status,
            message: errorMessage,
            error: exception.code, // Optional: expose Prisma error code
            timestamp: new Date().toISOString(),
        });
    }
}
