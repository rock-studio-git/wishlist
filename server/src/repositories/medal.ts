import { getDb } from '../db/connection.js';
import type { Medal } from '../types/index.js';

export const medalRepository = {
  all(): Medal[] {
    return getDb().prepare('SELECT * FROM medal ORDER BY drop_rate DESC').all() as Medal[];
  },

  findById(medalId: string): Medal | undefined {
    return getDb().prepare('SELECT * FROM medal WHERE medal_id = ?').get(medalId) as Medal | undefined;
  },

  insert(medal: Medal): void {
    getDb()
      .prepare(
        'INSERT INTO medal (medal_id, name, rarity, drop_rate, light_threshold, image) VALUES (@medal_id, @name, @rarity, @drop_rate, @light_threshold, @image)',
      )
      .run(medal);
  },

  count(): number {
    const row = getDb().prepare('SELECT COUNT(*) AS n FROM medal').get() as { n: number };
    return row.n;
  },
};
