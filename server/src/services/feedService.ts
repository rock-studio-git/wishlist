import { randomUUID } from 'node:crypto';
import { getDb } from '../db/connection.js';
import { feedRepository, type FeedWithOwner } from '../repositories/feed.js';
import { commentRepository } from '../repositories/comment.js';
import { boxRepository } from '../repositories/box.js';
import { AppError, ErrorCode } from '../errors.js';
import type { VoteOption } from '../types/index.js';

export interface CreateFeedInput {
  title?: string;
  option_a: string;
  option_b?: string;
  tags?: string[];
  images?: string[];
}

const B_PLACEHOLDER = '另一个选择（等你来补充）';

function parseList(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function serializeFeed(f: FeedWithOwner, withVotes: boolean) {
  const base = {
    feed_id: f.feed_id,
    owner: { user_id: f.owner_id, username: f.owner_username, avatar: f.owner_avatar },
    title: f.title,
    option_a: f.option_a,
    option_b: f.option_b,
    images: parseList(f.images),
    tags: parseList(f.tags),
    status: f.status,
    end_type: f.end_type,
    vote_count: f.vote_count,
    reason_count: f.reason_count,
    created_at: f.created_at,
    expire_at: f.expire_at,
    ended_at: f.ended_at,
    final_vote: f.final_vote,
  };
  return withVotes ? { ...base, votes: { a: f.vote_a, b: f.vote_b, none: f.vote_none } } : base;
}

/** 广场列表：进行中排前 + 已结束保留、时间倒序、不含票数分布 */
export function listFeeds() {
  return feedRepository.listAll().map((f) => serializeFeed(f, false));
}

/** 发帖：feed +1、主人待打赏盲盒 +1（同一事务） */
export function createFeed(ownerId: string, input: CreateFeedInput) {
  const now = Math.floor(Date.now() / 1000);
  const feed = {
    feed_id: randomUUID(),
    owner_id: ownerId,
    title: input.title?.trim() ? input.title : null,
    option_a: input.option_a,
    option_b: input.option_b?.trim() ? input.option_b : B_PLACEHOLDER,
    images: input.images?.length ? JSON.stringify(input.images) : null,
    tags: input.tags?.length ? JSON.stringify(input.tags) : null,
    status: 'ongoing' as const,
    end_type: null,
    vote_a: 0,
    vote_b: 0,
    vote_none: 0,
    vote_count: 0,
    reason_count: 0,
    created_at: now,
    expire_at: now + 259200,
    ended_at: null,
    final_vote: null,
  };
  const tx = getDb().transaction(() => {
    feedRepository.insert(feed);
    boxRepository.increment(ownerId, 1);
  });
  tx();
  return { feed_id: feed.feed_id };
}

/** 卡片详情：含评论；仅主人或已投票者返回票数分布（防跟风） */
export function getDetail(feedId: string, viewerId?: string) {
  const feed = feedRepository.findById(feedId);
  if (!feed) throw new AppError(ErrorCode.CARD_NOT_FOUND, '卡片不存在', 404);

  const isOwner = !!viewerId && feed.owner_id === viewerId;
  const myRow = viewerId ? commentRepository.findActiveByFeedAuthor(feedId, viewerId) : undefined;
  const hasVoted = !!myRow && myRow.status === 'normal';
  // 防跟风仅针对进行中：主人 / 已投票 / 已结束 均返回票数分布（PRD 2.3，03 v1.2）
  const withVotes = isOwner || hasVoted || feed.status === 'ended';

  const comments = commentRepository.findByFeed(feedId).map((c) => ({
    comment_id: c.comment_id,
    author: { user_id: c.author_id, username: c.author_username, avatar: c.author_avatar },
    vote: c.vote,
    text: c.text,
    status: c.status,
    is_adopted: c.is_adopted,
    created_at: c.created_at,
  }));

  return {
    ...serializeFeed(feed, withVotes),
    has_voted: hasVoted,
    my_vote: hasVoted && myRow ? { vote: myRow.vote, text: myRow.text } : null,
    comments,
  };
}

/** 编辑卡片：仅主人、进行中 */
export function updateFeed(ownerId: string, feedId: string, input: Partial<CreateFeedInput>) {
  const feed = feedRepository.findById(feedId);
  if (!feed) throw new AppError(ErrorCode.CARD_NOT_FOUND, '卡片不存在', 404);
  if (feed.owner_id !== ownerId) throw new AppError(ErrorCode.CARD_NOT_OWNER, '只有卡片主人才能编辑', 403);
  if (feed.status !== 'ongoing') throw new AppError(ErrorCode.CARD_ENDED, '已结束的卡片不可编辑', 409);

  const patch: Record<string, unknown> = {};
  if ('title' in input) patch.title = input.title?.trim() ? input.title : null;
  if ('option_a' in input && input.option_a) patch.option_a = input.option_a;
  if ('option_b' in input) patch.option_b = input.option_b?.trim() ? input.option_b : B_PLACEHOLDER;
  if ('tags' in input) patch.tags = input.tags?.length ? JSON.stringify(input.tags) : null;
  if ('images' in input) patch.images = input.images?.length ? JSON.stringify(input.images) : null;

  feedRepository.update(feedId, patch as never);
  return { feed_id: feedId };
}

/** 删除卡片：仅主人（级联删评论；不回退盲盒，与 PRD 一致） */
export function deleteFeed(ownerId: string, feedId: string) {
  const feed = feedRepository.findById(feedId);
  if (!feed) throw new AppError(ErrorCode.CARD_NOT_FOUND, '卡片不存在', 404);
  if (feed.owner_id !== ownerId) throw new AppError(ErrorCode.CARD_NOT_OWNER, '只有卡片主人才能删除', 403);

  const tx = getDb().transaction(() => {
    commentRepository.removeByFeed(feedId);
    feedRepository.remove(feedId);
  });
  tx();
  return { feed_id: feedId };
}

/** 他人主页：账号信息 + 发帖列表（供 P5 他人主页，可选） */
export function getUserProfile(userId: string) {
  const feeds = feedRepository.findByOwner(userId).map((f) => serializeFeed(f, false));
  return { user_id: userId, feeds };
}

/** 回填结果：主人直接选定 A/B/none 结束卡片，不发盲盒（PRD 2.2-C #13，03 v1.2） */
export function fillResult(ownerId: string, feedId: string, vote: VoteOption) {
  const feed = feedRepository.findById(feedId);
  if (!feed) throw new AppError(ErrorCode.CARD_NOT_FOUND, '卡片不存在', 404);
  if (feed.owner_id !== ownerId) throw new AppError(ErrorCode.CARD_NOT_OWNER, '只有卡片主人才能回填结果', 403);
  if (feed.status !== 'ongoing') throw new AppError(ErrorCode.CARD_ENDED, '卡片已结束，不能再回填', 409);

  const now = Math.floor(Date.now() / 1000);
  feedRepository.update(feedId, { status: 'ended', end_type: 'fill', ended_at: now, final_vote: vote });
  return { feed_id: feedId, feed_status: 'ended' as const };
}
