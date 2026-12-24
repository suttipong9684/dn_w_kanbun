import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { BoardModule } from './modules/board/board.module.js';
import { CardModule } from './modules/card/card.module.js';
import { ConfigModule } from './shared/config/config.module.js';
import { PrismaModule } from './shared/prisma/prisma.module.js';

@Module({
  imports: [ConfigModule, PrismaModule, AuthModule, BoardModule, CardModule],
  controllers: [HealthController],
})
export class AppModule {}
