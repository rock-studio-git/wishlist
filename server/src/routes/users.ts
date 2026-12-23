import { Router } from 'express';
import { accountRepository } from '../repositories/account.js';
import { feedRepository } from '../repositories/feed.js';
import { getMe } from '../services/authService.js';
import { getMyMedals, getUserMedals } from '../services/medalService.js';
import { getUserProfile } from '../services/feedService.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { AppError, ErrorCode } from '../errors.js';

export const usersRouter = Router();

/** GET /api/users/me —— 当前账号信息 */
usersRouter.get('/me', requireAuth, (req: AuthRequest, res) => {
  res.json({ data: getMe(req.userId!) });
});

/** GET /api/users/me/medals —— 我的勋章墙（主人态：含持有/阈值/点亮） */
usersRouter.get('/me/medals', requireAuth, (req: AuthRequest, res) => {
  res.json({ data: getMyMedals(req.userId!) });
});

/** GET /api/users/:id —— 他人主页（头像/注册名 + 勋章汇总 + 发帖数） */
usersRouter.get('/:id', (req, res) => {
  const account = accountRepository.findById(req.params.id);
  if (!account) throw new AppError(ErrorCode.USER_NOT_FOUND, '用户不存在', 404);
  const litMedals = getUserMedals(account.user_id);
  const feeds = feedRepository.findByOwner(account.user_id);
  res.json({
    data: {
      user_id: account.user_id,
      username: account.username,
      avatar: account.avatar,
      is_bot: account.is_bot,
      lit_medal_count: litMedals.length,
      feed_count: feeds.length,
    },
  });
});

/** GET /api/users/:id/medals —— 他人勋章墙（客人态：仅已点亮） */
usersRouter.get('/:id/medals', (req, res) => {
  const account = accountRepository.findById(req.params.id);
  if (!account) throw new AppError(ErrorCode.USER_NOT_FOUND, '用户不存在', 404);
  res.json({ data: getUserMedals(account.user_id) });
});

/** GET /api/users/:id/feeds —— 他人发帖列表（P5 他人主页「TA 的卡片」） */
usersRouter.get('/:id/feeds', (req, res) => {
  const account = accountRepository.findById(req.params.id);
  if (!account) throw new AppError(ErrorCode.USER_NOT_FOUND, '用户不存在', 404);
  res.json({ data: getUserProfile(account.user_id) });
});
