import { getDb } from '../db/connection.js';
import type { Account } from '../types/index.js';

export const accountRepository = {
  all(): Account[] {
    return getDb().prepare('SELECT * FROM account ORDER BY is_bot ASC, created_at ASC').all() as Account[];
  },

  listReal(): Account[] {
    return getDb().prepare('SELECT * FROM account WHERE is_bot = 0 ORDER BY created_at ASC').all() as Account[];
  },

  /** 未被领取的真人账号（claimed_at IS NULL） */
  listUnclaimedReal(): Account[] {
    return getDb()
      .prepare('SELECT * FROM account WHERE is_bot = 0 AND claimed_at IS NULL ORDER BY created_at ASC')
      .all() as Account[];
  },

  markClaimed(userId: string, now: number): void {
    getDb().prepare('UPDATE account SET claimed_at = ? WHERE user_id = ?').run(now, userId);
  },

  findById(userId: string): Account | undefined {
    return getDb().prepare('SELECT * FROM account WHERE user_id = ?').get(userId) as Account | undefined;
  },

  findByUsername(username: string): Account | undefined {
    return getDb().prepare('SELECT * FROM account WHERE username = ?').get(username) as Account | undefined;
  },

  insert(account: Account): void {
    getDb()
      .prepare(
        'INSERT INTO account (user_id, username, password, avatar, is_bot, claimed_at, created_at) VALUES (@user_id, @username, @password, @avatar, @is_bot, @claimed_at, @created_at)',
      )
      .run(account);
  },
};
