import { getDb } from '../db/connection.js';
import { feedRepository } from '../repositories/feed.js';
import { commentRepository } from '../repositories/comment.js';
import { AppError, ErrorCode } from '../errors.js';

/** 删除评论（仅卡片主人；可删已采纳、不追回勋章；作废该票） */
export function deleteComment(ownerId: string, commentId: string) {
  const comment = commentRepository.findById(commentId);
  if (!comment) throw new AppError(ErrorCode.COMMENT_NOT_FOUND, '评论不存在', 404);

  const feed = feedRepository.findById(comment.feed_id);
  if (!feed) throw new AppError(ErrorCode.CARD_NOT_FOUND, '卡片不存在', 404);
  if (feed.owner_id !== ownerId) throw new AppError(ErrorCode.CARD_NOT_OWNER, '只有卡片主人才能删除评论', 403);
  if (comment.status === 'deleted') throw new AppError(ErrorCode.COMMENT_NOT_FOUND, '评论不存在', 404);

  const now = Math.floor(Date.now() / 1000);
  const tx = getDb().transaction(() => {
    // 未撤回的评论：作废该票（回退票数 / 参与数 / 理由计数）；已撤回的已回退过，不再回退
    if (comment.status === 'normal') {
      feedRepository.removeVote(comment.feed_id, comment.vote, !!comment.text);
    }
    commentRepository.update(commentId, { status: 'deleted', deleted_at: now });
  });
  tx();
  return { comment_id: commentId };
}
