import { Controller, Get, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('Health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({
    summary: 'Health check',
    description: 'Returns application health status',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Application is running',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: { type: 'string', example: 'Hello World!' },
        message: { type: 'string', example: 'Application is running' },
        timestamp: { type: 'string', example: '2025-01-10T10:30:00.000Z' },
        path: { type: 'string', example: '/' },
      },
    },
  })
  getHello(): string {
    return this.appService.getHello();
  }
}
