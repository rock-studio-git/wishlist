import { getDb } from '../db/connection.js';
import type { Comment, CommentStatus } from '../types/index.js';

export interface CommentWithAuthor extends Comment {
  author_username: string;
  author_avatar: string;
  author_is_bot: 0 | 1;
}

const COMMENT_COLS = 'c.comment_id, c.feed_id, c.author_id, c.vote, c.text, c.status, c.is_adopted, c.created_at, c.deleted_at';

function toView(row: Record<string, unknown>): CommentWithAuthor {
  return {
    comment_id: row.comment_id as string,
    feed_id: row.feed_id as string,
    author_id: row.author_id as string,
    vote: row.vote as Comment['vote'],
    text: row.text as string | null,
    status: row.status as CommentStatus,
    is_adopted: row.is_adopted as 0 | 1,
    created_at: row.created_at as number,
    deleted_at: row.deleted_at as number | null,
    author_username: row.author_username as string,
    author_avatar: row.author_avatar as string,
    author_is_bot: row.author_is_bot as 0 | 1,
  };
}

export const commentRepository = {
  /** 某卡片有效评论：排除 deleted，采纳置顶 + 时间倒序 */
  findByFeed(feedId: string): CommentWithAuthor[] {
    const rows = getDb()
      .prepare(
        `SELECT ${COMMENT_COLS}, a.username AS author_username, a.avatar AS author_avatar, a.is_bot AS author_is_bot
         FROM comment c JOIN account a ON a.user_id = c.author_id
         WHERE c.feed_id = ? AND c.status != 'deleted'
         ORDER BY c.is_adopted DESC, c.created_at DESC`,
      )
      .all(feedId) as Record<string, unknown>[];
    return rows.map(toView);
  },

  findById(commentId: string): Comment | undefined {
    return getDb().prepare('SELECT * FROM comment WHERE comment_id = ?').get(commentId) as Comment | undefined;
  },

  /** 该卡片该作者的「有效占位」记录（normal / withdrawn，用于一人一票判定） */
  findActiveByFeedAuthor(feedId: string, authorId: string): Comment | undefined {
    return getDb()
      .prepare("SELECT * FROM comment WHERE feed_id = ? AND author_id = ? AND status IN ('normal','withdrawn')")
      .get(feedId, authorId) as Comment | undefined;
  },

  insert(comment: Comment): void {
    getDb()
      .prepare(
        `INSERT INTO comment (comment_id, feed_id, author_id, vote, text, status, is_adopted, created_at, deleted_at)
         VALUES (@comment_id, @feed_id, @author_id, @vote, @text, @status, @is_adopted, @created_at, @deleted_at)`,
      )
      .run(comment);
  },

  /** 撤回后的重投：更新既有占位行 */
  update(commentId: string, patch: Partial<Comment>): void {
    const allowed = ['vote', 'text', 'status', 'is_adopted', 'deleted_at'] as const;
    const sets: string[] = [];
    const params: Record<string, unknown> = { comment_id: commentId };
    for (const key of allowed) {
      if (key in patch) {
        sets.push(`${key} = @${key}`);
        params[key] = patch[key];
      }
    }
    if (!sets.length) return;
    getDb().prepare(`UPDATE comment SET ${sets.join(', ')} WHERE comment_id = @comment_id`).run(params);
  },

  /** 删除卡片时级联删除其全部评论 */
  removeByFeed(feedId: string): void {
    getDb().prepare('DELETE FROM comment WHERE feed_id = ?').run(feedId);
  },
};
