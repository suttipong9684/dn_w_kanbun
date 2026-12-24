import type { INestApplication } from '@nestjs/common';
import { ErrorFilter } from './shared/http/error.filter.js';

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.useGlobalFilters(new ErrorFilter());
}
