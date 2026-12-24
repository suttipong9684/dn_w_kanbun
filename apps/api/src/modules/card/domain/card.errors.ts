import { DomainError } from '../../../shared/domain/domain-error.js';

export class BlankTitleError extends DomainError {
  readonly code = 'BLANK_TITLE';
  readonly kind = 'conflict';

  constructor() {
    super('A card title cannot be blank');
  }
}

export class CardNotFoundError extends DomainError {
  readonly code = 'CARD_NOT_FOUND';
  readonly kind = 'not-found';

  constructor() {
    super('This card does not exist');
  }
}

export class ColumnIsFullError extends DomainError {
  readonly code = 'COLUMN_IS_FULL';
  readonly kind = 'conflict';

  constructor() {
    super('This column has reached its card limit');
  }
}

export class CardBelongsToAnotherBoardError extends DomainError {
  readonly code = 'CARD_BELONGS_TO_ANOTHER_BOARD';
  readonly kind = 'conflict';

  constructor() {
    super('A card cannot move to another board');
  }
}
