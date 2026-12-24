import { DomainError } from '../../../shared/domain/domain-error.js';

export class BlankNameError extends DomainError {
  readonly code = 'BLANK_NAME';
  readonly kind = 'conflict';

  constructor() {
    super('A name cannot be blank');
  }
}

export class InvalidCardLimitError extends DomainError {
  readonly code = 'INVALID_CARD_LIMIT';
  readonly kind = 'conflict';

  constructor() {
    super('A card limit must be a whole number of at least one');
  }
}

export class BoardNotFoundError extends DomainError {
  readonly code = 'BOARD_NOT_FOUND';
  readonly kind = 'not-found';

  constructor() {
    super('This board does not exist');
  }
}

export class ColumnNotFoundError extends DomainError {
  readonly code = 'COLUMN_NOT_FOUND';
  readonly kind = 'not-found';

  constructor() {
    super('This column does not exist');
  }
}
