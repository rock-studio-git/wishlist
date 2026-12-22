import { randomUUID } from 'node:crypto';
import { getDb } from '../db/connection.js';
import { feedRepository } from '../repositories/feed.js';
import { commentRepository } from '../repositories/comment.js';
import { AppError, ErrorCode } from '../errors.js';
import type { VoteOption } from '../types/index.js';

export interface VoteInput {
  vote: VoteOption;
  text?: string;
}

/** 投票 / 评论：一卡一票；撤回后重投 = 更新原占位行 */
export function vote(userId: string, feedId: string, input: VoteInput) {
  const feed = feedRepository.findById(feedId);
  if (!feed) throw new AppError(ErrorCode.CARD_NOT_FOUND, '卡片不存在', 404);
  if (feed.status !== 'ongoing') throw new AppError(ErrorCode.CARD_ENDED, '卡片已结束，只能围观', 409);

  const existing = commentRepository.findActiveByFeedAuthor(feedId, userId);
  if (existing && existing.status === 'normal') {
    throw new AppError(ErrorCode.ALREADY_VOTED, '你已参与过本卡片', 409);
  }

  const now = Math.floor(Date.now() / 1000);
  const text = input.text?.trim() ? input.text : null;
  const withReason = !!text;
  const commentId = existing ? existing.comment_id : randomUUID();

  const tx = getDb().transaction(() => {
    if (existing) {
      commentRepository.update(existing.comment_id, {
        vote: input.vote,
        text,
        status: 'normal',
        deleted_at: null,
      });
    } else {
      commentRepository.insert({
        comment_id: commentId,
        feed_id: feedId,
        author_id: userId,
        vote: input.vote,
        text,
        status: 'normal',
        is_adopted: 0,
        created_at: now,
        deleted_at: null,
      });
    }
    feedRepository.addVote(feedId, input.vote, withReason);
  });
  tx();
  return { comment_id: commentId };
}

/** 撤回本人投票（含纯投票；已采纳不可撤回） */
export function withdraw(userId: string, feedId: string) {
  const feed = feedRepository.findById(feedId);
  if (!feed) throw new AppError(ErrorCode.CARD_NOT_FOUND, '卡片不存在', 404);

  const existing = commentRepository.findActiveByFeedAuthor(feedId, userId);
  if (!existing || existing.status !== 'normal') {
    throw new AppError(ErrorCode.VOTE_NOT_FOUND, '你没有可撤回的投票', 404);
  }
  if (existing.is_adopted) {
    throw new AppError(ErrorCode.ADOPT_ALREADY, '已采纳的评论不可撤回', 409);
  }

  const now = Math.floor(Date.now() / 1000);
  const withReason = !!existing.text;
  const tx = getDb().transaction(() => {
    commentRepository.update(existing.comment_id, { status: 'withdrawn', deleted_at: now });
    feedRepository.removeVote(feedId, existing.vote, withReason);
  });
  tx();
  return { comment_id: existing.comment_id };
}
