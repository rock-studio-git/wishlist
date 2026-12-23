import { getDb } from '../db/connection.js';
import { feedRepository } from '../repositories/feed.js';
import { commentRepository } from '../repositories/comment.js';
import { boxRepository } from '../repositories/box.js';
import { AppError, ErrorCode } from '../errors.js';

/** 采纳评论：结束卡片 + 送出盲盒（被采纳者待拆 +1）；同一事务 */
export function adopt(ownerId: string, feedId: string, commentId: string) {
  const feed = feedRepository.findById(feedId);
  if (!feed) throw new AppError(ErrorCode.CARD_NOT_FOUND, '卡片不存在', 404);
  if (feed.owner_id !== ownerId) throw new AppError(ErrorCode.CARD_NOT_OWNER, '只有卡片主人才能采纳', 403);
  if (feed.status !== 'ongoing') throw new AppError(ErrorCode.CARD_ENDED, '卡片已结束，不能再采纳', 409);

  const comment = commentRepository.findById(commentId);
  if (!comment || comment.feed_id !== feedId) {
    throw new AppError(ErrorCode.COMMENT_NOT_FOUND, '评论不存在', 404);
  }
  if (comment.status !== 'normal') {
    throw new AppError(ErrorCode.ADOPT_COMMENT_INVALID, '该评论已撤回或删除，无法采纳', 409);
  }
  if (comment.is_adopted) {
    throw new AppError(ErrorCode.ADOPT_ALREADY, '该评论已被采纳', 409);
  }
  if (boxRepository.getBoxCount(ownerId) <= 0) {
    throw new AppError(ErrorCode.ADOPT_NO_BOX, '暂无盲盒可送，先发帖获得盲盒吧', 409);
  }

  const now = Math.floor(Date.now() / 1000);
  const tx = getDb().transaction(() => {
    commentRepository.update(commentId, { is_adopted: 1 });
    feedRepository.update(feedId, { status: 'ended', end_type: 'adopted', ended_at: now, final_vote: comment.vote });
    boxRepository.increment(ownerId, -1); // 主人待打赏 -1
    boxRepository.incrementPending(comment.author_id, 1); // 被采纳者待拆 +1
  });
  tx();
  return { adopted_comment_id: commentId, awarded_user_id: comment.author_id, feed_status: 'ended' as const };
}
