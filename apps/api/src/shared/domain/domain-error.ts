export abstract class DomainError extends Error {
  abstract readonly code: string;
  abstract readonly kind: 'not-found' | 'conflict' | 'unauthorized' | 'too-many-attempts';
}
