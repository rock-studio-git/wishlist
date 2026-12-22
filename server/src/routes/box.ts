import { Router } from 'express';
import { getMyBox, openBox } from '../services/boxService.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';

export const boxRouter = Router();

/** GET /api/me/box —— 我的盲盒 */
boxRouter.get('/box', requireAuth, (req: AuthRequest, res) => {
  res.json({ data: getMyBox(req.userId!) });
});

/** POST /api/me/box/open —— 拆盲盒 */
boxRouter.post('/box/open', requireAuth, (req: AuthRequest, res) => {
  res.json({ data: openBox(req.userId!) });
});
