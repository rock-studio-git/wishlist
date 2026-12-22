import { Router } from 'express';
import { deleteComment } from '../services/commentService.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';

export const commentsRouter = Router();

/** DELETE /api/comments/:id —— 删除评论（仅卡片主人） */
commentsRouter.delete('/:id', requireAuth, (req: AuthRequest, res) => {
  res.json({ data: deleteComment(req.userId!, req.params.id) });
});
