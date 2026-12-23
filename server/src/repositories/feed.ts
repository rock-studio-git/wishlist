import { getDb } from '../db/connection.js';
import type { Feed, FeedStatus, VoteOption } from '../types/index.js';

export interface FeedWithOwner extends Feed {
  owner_username: string;
  owner_avatar: string;
  owner_is_bot: 0 | 1;
}

const FEED_COLS =
  'f.feed_id, f.owner_id, f.title, f.option_a, f.option_b, f.images, f.tags, f.status, f.end_type, ' +
  'f.vote_a, f.vote_b, f.vote_none, f.vote_count, f.reason_count, f.created_at, f.expire_at, f.ended_at, f.final_vote';

const JOIN_OWNER =
  'FROM feed f JOIN account o ON o.user_id = f.owner_id';

function toView(row: Record<string, unknown>): FeedWithOwner {
  return {
    feed_id: row.feed_id as string,
    owner_id: row.owner_id as string,
    title: row.title as string | null,
    option_a: row.option_a as string,
    option_b: row.option_b as string,
    images: row.images as string | null,
    tags: row.tags as string | null,
    status: row.status as FeedStatus,
    end_type: row.end_type as FeedWithOwner['end_type'],
    vote_a: row.vote_a as number,
    vote_b: row.vote_b as number,
    vote_none: row.vote_none as number,
    vote_count: row.vote_count as number,
    reason_count: row.reason_count as number,
    created_at: row.created_at as number,
    expire_at: row.expire_at as number,
    ended_at: row.ended_at as number | null,
    final_vote: row.final_vote as FeedWithOwner['final_vote'],
    owner_username: row.owner_username as string,
    owner_avatar: row.owner_avatar as string,
    owner_is_bot: row.owner_is_bot as 0 | 1,
  };
}

const VOTE_COL: Record<VoteOption, string> = { a: 'vote_a', b: 'vote_b', none: 'vote_none' };

export const feedRepository = {
  /** 广场列表：进行中排前 + 已结束保留，时间倒序（含主人信息，不含票数分布由上层决定） */
  listAll(): FeedWithOwner[] {
    const rows = getDb()
      .prepare(`SELECT ${FEED_COLS}, o.username AS owner_username, o.avatar AS owner_avatar, o.is_bot AS owner_is_bot ${JOIN_OWNER} ORDER BY (f.status = 'ongoing') DESC, f.created_at DESC`)
      .all() as Record<string, unknown>[];
    return rows.map(toView);
  },

  findById(feedId: string): FeedWithOwner | undefined {
    const row = getDb()
      .prepare(`SELECT ${FEED_COLS}, o.username AS owner_username, o.avatar AS owner_avatar, o.is_bot AS owner_is_bot ${JOIN_OWNER} WHERE f.feed_id = ?`)
      .get(feedId) as Record<string, unknown> | undefined;
    return row ? toView(row) : undefined;
  },

  findByOwner(ownerId: string): FeedWithOwner[] {
    const rows = getDb()
      .prepare(`SELECT ${FEED_COLS}, o.username AS owner_username, o.avatar AS owner_avatar, o.is_bot AS owner_is_bot ${JOIN_OWNER} WHERE f.owner_id = ? ORDER BY f.created_at DESC`)
      .all(ownerId) as Record<string, unknown>[];
    return rows.map(toView);
  },

  insert(feed: Feed): void {
    getDb()
      .prepare(
        `INSERT INTO feed (feed_id, owner_id, title, option_a, option_b, images, tags, status, end_type, vote_a, vote_b, vote_none, vote_count, reason_count, created_at, expire_at, ended_at, final_vote)
         VALUES (@feed_id, @owner_id, @title, @option_a, @option_b, @images, @tags, @status, @end_type, @vote_a, @vote_b, @vote_none, @vote_count, @reason_count, @created_at, @expire_at, @ended_at, @final_vote)`,
      )
      .run(feed);
  },

  update(feedId: string, patch: Partial<Feed>): void {
    const allowed = ['title', 'option_a', 'option_b', 'images', 'tags', 'status', 'end_type', 'ended_at', 'final_vote'] as const;
    const sets: string[] = [];
    const params: Record<string, unknown> = { feed_id: feedId };
    for (const key of allowed) {
      if (key in patch) {
        sets.push(`${key} = @${key}`);
        params[key] = patch[key];
      }
    }
    if (!sets.length) return;
    getDb().prepare(`UPDATE feed SET ${sets.join(', ')} WHERE feed_id = @feed_id`).run(params);
  },

  remove(feedId: string): void {
    getDb().prepare('DELETE FROM feed WHERE feed_id = ?').run(feedId);
  },

  /** 投票写入：对应选项 +1、参与数 +1、理由非空则评论数 +1 */
  addVote(feedId: string, option: VoteOption, withReason: boolean): void {
    const col = VOTE_COL[option];
    const reason = withReason ? 1 : 0;
    getDb()
      .prepare(`UPDATE feed SET ${col} = ${col} + 1, vote_count = vote_count + 1, reason_count = reason_count + ? WHERE feed_id = ?`)
      .run(reason, feedId);
  },

  /** 撤回：对应选项 -1、参与数 -1、理由非空则评论数 -1 */
  removeVote(feedId: string, option: VoteOption, withReason: boolean): void {
    const col = VOTE_COL[option];
    const reason = withReason ? 1 : 0;
    getDb()
      .prepare(`UPDATE feed SET ${col} = MAX(0, ${col} - 1), vote_count = MAX(0, vote_count - 1), reason_count = MAX(0, reason_count - ?) WHERE feed_id = ?`)
      .run(reason, feedId);
  },
};
