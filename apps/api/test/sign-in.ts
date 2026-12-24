import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { testInviteCode, testPassword } from './test-environment.js';

/** Registers a user and returns an HTTP client that keeps their session cookie. */
export async function signIn(app: INestApplication<App>, username = 'somchai') {
  const agent = request.agent(app.getHttpServer());
  await agent
    .post('/api/users')
    .send({ username, password: testPassword, inviteCode: testInviteCode })
    .expect(201);
  return agent;
}
