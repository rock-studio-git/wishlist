/* 统一业务错误：携带错误码（承接 PRD 各异常分支，03 5.1） */

export const ErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_TOKEN: 'INVALID_TOKEN',
  ACCOUNT_EXHAUSTED: 'ACCOUNT_EXHAUSTED',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  CARD_NOT_FOUND: 'CARD_NOT_FOUND',
  CARD_ENDED: 'CARD_ENDED',
  CARD_NOT_OWNER: 'CARD_NOT_OWNER',
  ALREADY_VOTED: 'ALREADY_VOTED',
  VOTE_NOT_FOUND: 'VOTE_NOT_FOUND',
  COMMENT_NOT_FOUND: 'COMMENT_NOT_FOUND',
  ADOPT_ALREADY: 'ADOPT_ALREADY',
  ADOPT_NO_BOX: 'ADOPT_NO_BOX',
  ADOPT_COMMENT_INVALID: 'ADOPT_COMMENT_INVALID',
  BOX_EMPTY: 'BOX_EMPTY',
  MEDAL_NOT_CONFIGURED: 'MEDAL_NOT_CONFIGURED',
  INTERNAL: 'INTERNAL',
} as const;

export type ErrorCodeValue = (typeof ErrorCode)[keyof typeof ErrorCode];

export class AppError extends Error {
  readonly code: ErrorCodeValue;
  readonly status: number;

  constructor(code: ErrorCodeValue, message: string, status = 400) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
  }
}
