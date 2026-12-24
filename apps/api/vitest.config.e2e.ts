import { defineConfig } from 'vitest/config';
import { testEnvironment } from './test/test-environment.js';

Object.assign(process.env, testEnvironment);

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    globalSetup: './test/global-setup.ts',
    // Every file shares one test database.
    fileParallelism: false,
    env: testEnvironment,
  },
});
