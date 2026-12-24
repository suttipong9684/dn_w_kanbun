import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { LogIn } from './application/log-in.js';
import { Register } from './application/register.js';
import { ResetPassword } from './application/reset-password.js';
import { SessionKeeper } from './application/session-keeper.js';
import { AccountLock } from './domain/account-lock.js';
import { AttemptRepository } from './domain/attempt.repository.js';
import { PasswordHasher } from './domain/password-hasher.js';
import { SessionRepository } from './domain/session.repository.js';
import { UserRepository } from './domain/user.repository.js';
import { PrismaAccountLock } from './infrastructure/prisma-account-lock.js';
import { PrismaAttemptRepository } from './infrastructure/prisma-attempt.repository.js';
import { PrismaSessionRepository } from './infrastructure/prisma-session.repository.js';
import { PrismaUserRepository } from './infrastructure/prisma-user.repository.js';
import { ScryptPasswordHasher } from './infrastructure/scrypt-password-hasher.js';
import { SessionController } from './presentation/session.controller.js';
import { SessionCookie } from './presentation/session.cookie.js';
import { SessionGuard } from './presentation/session.guard.js';
import { UserController } from './presentation/user.controller.js';

@Module({
  controllers: [UserController, SessionController],
  providers: [
    { provide: UserRepository, useClass: PrismaUserRepository },
    { provide: SessionRepository, useClass: PrismaSessionRepository },
    { provide: AttemptRepository, useClass: PrismaAttemptRepository },
    { provide: AccountLock, useClass: PrismaAccountLock },
    { provide: PasswordHasher, useClass: ScryptPasswordHasher },
    { provide: APP_GUARD, useClass: SessionGuard },
    Register,
    LogIn,
    ResetPassword,
    SessionKeeper,
    SessionCookie,
  ],
})
export class AuthModule {}
