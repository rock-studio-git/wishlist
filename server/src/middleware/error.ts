import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError, ErrorCode } from '../errors.js';

/** 统一错误 → 03 5.1 响应格式 { error: { code, message } } */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } });
    return;
  }

  if (err instanceof ZodError) {
    const first = err.issues[0];
    const path = first?.path?.join('.') || 'body';
    res.status(400).json({
      error: { code: ErrorCode.VALIDATION_ERROR, message: `参数校验失败：${path} ${first?.message ?? ''}` },
    });
    return;
  }

  console.error('[unhandled]', err);
  res.status(500).json({ error: { code: ErrorCode.INTERNAL, message: '服务器开小差了，稍后再试' } });
}

/** 404 兜底 */
export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: '接口不存在' } });
}
