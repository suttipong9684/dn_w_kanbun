import { Controller, Get } from '@nestjs/common';
import { Public } from './modules/auth/presentation/public.decorator.js';
import { PrismaService } from './shared/prisma/prisma.service.js';

@Public()
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check(): Promise<{ status: 'ok' }> {
    await this.prisma.$queryRaw`SELECT 1`;
    return { status: 'ok' };
  }
}
