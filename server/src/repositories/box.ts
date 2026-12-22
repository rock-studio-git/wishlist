import { getDb } from '../db/connection.js';

export interface UserMedalRow {
  medal_id: string;
  count: number;
  first_obtained_at: number;
}

export const boxRepository = {
  /** 待打赏盲盒数（无行视为 0） */
  getBoxCount(userId: string): number {
    const row = getDb().prepare('SELECT count FROM user_box WHERE user_id = ?').get(userId) as
      | { count: number }
      | undefined;
    return row?.count ?? 0;
  },

  /** 待拆盲盒数（无行视为 0） */
  getPendingCount(userId: string): number {
    const row = getDb().prepare('SELECT pending_count FROM user_box WHERE user_id = ?').get(userId) as
      | { pending_count: number }
      | undefined;
    return row?.pending_count ?? 0;
  },

  ensureRow(userId: string): void {
    getDb()
      .prepare('INSERT OR IGNORE INTO user_box (user_id, count, pending_count) VALUES (?, 0, 0)')
      .run(userId);
  },

  /** 待打赏盲盒 +delta（可为负） */
  increment(userId: string, delta: number): void {
    this.ensureRow(userId);
    getDb()
      .prepare('UPDATE user_box SET count = MAX(0, count + ?) WHERE user_id = ?')
      .run(delta, userId);
  },

  /** 待拆盲盒 +delta（可为负） */
  incrementPending(userId: string, delta: number): void {
    this.ensureRow(userId);
    getDb()
      .prepare('UPDATE user_box SET pending_count = MAX(0, pending_count + ?) WHERE user_id = ?')
      .run(delta, userId);
  },

  getUserMedals(userId: string): UserMedalRow[] {
    return getDb()
      .prepare('SELECT medal_id, count, first_obtained_at FROM user_medal WHERE user_id = ?')
      .all(userId) as UserMedalRow[];
  },

  /** 已收集勋章 +delta（无则新建） */
  addUserMedal(userId: string, medalId: string, delta: number, now: number): void {
    getDb()
      .prepare(
        `INSERT INTO user_medal (user_id, medal_id, count, first_obtained_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id, medal_id) DO UPDATE SET count = count + excluded.count`,
      )
      .run(userId, medalId, delta, now);
  },
};
