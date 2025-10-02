import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: string[] | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const r = res as Record<string, any>;

        // If validation errors exist
        if (Array.isArray(r.message)) {
          // Take only the **first error per field**
          const seenFields = new Set<string>();
          errors = r.message.filter((m: string | any) => {
            const field = typeof m === 'object' ? m.property : m;
            if (seenFields.has(field)) return false;
            seenFields.add(field);
            return true;
          }).map((m: string | any) => {
            // convert object to string if needed
            return typeof m === 'object' ? m.constraints[Object.keys(m.constraints)[0]] : m;
          });

          message = 'Validation failed';
        } else {
          message = r.message ?? message;
        }
      }
    } else if (exception instanceof Error) {
      message = exception.message || message;
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      message,
      errors,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
