import { Router } from 'express';
import { listFeeds, createFeed, getDetail, updateFeed, deleteFeed, fillResult } from '../services/feedService.js';
import { vote, withdraw } from '../services/voteService.js';
import { adopt } from '../services/adoptService.js';
import { requireAuth, optionalAuth, type AuthRequest } from '../middleware/auth.js';
import { createFeedSchema, updateFeedSchema, voteSchema, adoptSchema, fillSchema } from '../schemas/index.js';

export const feedsRouter = Router();

/** GET /api/feeds —— 广场列表 */
feedsRouter.get('/', (_req, res) => {
  res.json({ data: listFeeds() });
});

/** POST /api/feeds —— 发帖 */
feedsRouter.post('/', requireAuth, (req: AuthRequest, res) => {
  const input = createFeedSchema.parse(req.body);
  const result = createFeed(req.userId!, input);
  res.status(201).json({ data: result });
});

/** GET /api/feeds/:id —— 卡片详情（可选认证） */
feedsRouter.get('/:id', optionalAuth, (req: AuthRequest, res) => {
  res.json({ data: getDetail(req.params.id, req.userId) });
});

/** PATCH /api/feeds/:id —— 编辑卡片 */
feedsRouter.patch('/:id', requireAuth, (req: AuthRequest, res) => {
  const input = updateFeedSchema.parse(req.body);
  res.json({ data: updateFeed(req.userId!, req.params.id, input) });
});

/** DELETE /api/feeds/:id —— 删除卡片 */
feedsRouter.delete('/:id', requireAuth, (req: AuthRequest, res) => {
  res.json({ data: deleteFeed(req.userId!, req.params.id) });
});

/** POST /api/feeds/:id/votes —— 投票/评论 */
feedsRouter.post('/:id/votes', requireAuth, (req: AuthRequest, res) => {
  const input = voteSchema.parse(req.body);
  const result = vote(req.userId!, req.params.id, input);
  res.status(201).json({ data: result });
});

/** POST /api/feeds/:id/votes/withdraw —— 撤回投票 */
feedsRouter.post('/:id/votes/withdraw', requireAuth, (req: AuthRequest, res) => {
  res.json({ data: withdraw(req.userId!, req.params.id) });
});

/** POST /api/feeds/:id/adopt —— 采纳评论 */
feedsRouter.post('/:id/adopt', requireAuth, (req: AuthRequest, res) => {
  const input = adoptSchema.parse(req.body);
  res.json({ data: adopt(req.userId!, req.params.id, input.comment_id) });
});

/** POST /api/feeds/:id/fill —— 回填结果（结束卡片，不发盲盒） */
feedsRouter.post('/:id/fill', requireAuth, (req: AuthRequest, res) => {
  const input = fillSchema.parse(req.body);
  res.json({ data: fillResult(req.userId!, req.params.id, input.vote) });
});
