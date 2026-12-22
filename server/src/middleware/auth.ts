import jwt from 'jsonwebtoken';
import type { NextFunction, Request, Response } from 'express';
import { config } from '../config.js';
import { AppError, ErrorCode } from '../errors.js';

export interface AuthRequest extends Request {
  userId?: string;
}

/** 签发 JWT（sub = user_id） */
export function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

/** 从 Authorization: Bearer <token> 解析 user_id；失败抛 INVALID_TOKEN */
export function verifyToken(token: string): string {
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    if (typeof payload === 'string' || !payload.sub) {
      throw new Error('bad payload');
    }
    return String(payload.sub);
  } catch {
    throw new AppError(ErrorCode.INVALID_TOKEN, '登录已失效，请重新领取测试账号', 401);
  }
}

/** 必选认证：无 token 抛 UNAUTHORIZED */
export function requireAuth(req: AuthRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    next(new AppError(ErrorCode.UNAUTHORIZED, '请先领取测试账号登录', 401));
    return;
  }
  req.userId = verifyToken(header.slice('Bearer '.length));
  next();
}

/** 可选认证：有 token 则注入 user_id，无则放行（userId 为 undefined） */
export function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try {
      req.userId = verifyToken(header.slice('Bearer '.length));
    } catch (err) {
      // 可选认证：token 无效按未登录处理（详情接口仍可看公开部分）
      req.userId = undefined;
    }
  }
  next();
}
