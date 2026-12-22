import { Router } from 'express';
import { claimAccount } from '../services/authService.js';

export const authRouter = Router();

/** POST /api/auth/claim —— 领取测试账号 */
authRouter.post('/claim', (_req, res) => {
  const result = claimAccount();
  res.status(201).json({ data: result });
});
