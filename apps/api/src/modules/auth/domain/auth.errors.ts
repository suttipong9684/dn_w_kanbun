import { DomainError } from '../../../shared/domain/domain-error.js';

export class WrongPasswordError extends DomainError {
  readonly code = 'WRONG_PASSWORD';
  readonly kind = 'unauthorized';

  constructor() {
    super('The password is wrong');
  }
}

export class InvalidUsernameError extends DomainError {
  readonly code = 'INVALID_USERNAME';
  readonly kind = 'conflict';

  constructor() {
    super('A username has 3 to 30 letters a-z, digits, _ or -');
  }
}

export class InvalidPasswordError extends DomainError {
  readonly code = 'INVALID_PASSWORD';
  readonly kind = 'conflict';

  constructor() {
    super('A password has 10 to 200 characters');
  }
}

export class UsernameTakenError extends DomainError {
  readonly code = 'USERNAME_TAKEN';
  readonly kind = 'conflict';

  constructor() {
    super('This username is taken');
  }
}

export class UserNotFoundError extends DomainError {
  readonly code = 'USER_NOT_FOUND';
  readonly kind = 'not-found';

  constructor() {
    super('This user does not exist');
  }
}

export class WrongInviteCodeError extends DomainError {
  readonly code = 'WRONG_INVITE_CODE';
  readonly kind = 'unauthorized';

  constructor() {
    super('The invite code is wrong');
  }
}

export class WrongCredentialsError extends DomainError {
  readonly code = 'WRONG_CREDENTIALS';
  readonly kind = 'unauthorized';

  constructor() {
    super('The username or password is wrong');
  }
}

export class TooManyAttemptsError extends DomainError {
  readonly code = 'TOO_MANY_ATTEMPTS';
  readonly kind = 'too-many-attempts';

  constructor() {
    super('Too many attempts. Try again in 15 minutes.');
  }
}
