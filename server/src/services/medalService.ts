import { boxRepository } from '../repositories/box.js';
import { medalRepository } from '../repositories/medal.js';

export interface MyMedalView {
  medal_id: string;
  name: string;
  rarity: string;
  drop_rate: number;
  light_threshold: number;
  count: number;
  lit: boolean;
}

export interface PublicMedalView {
  medal_id: string;
  name: string;
  rarity: string;
  count: number;
  lit: boolean;
}

function countMap(userId: string): Record<string, number> {
  const map: Record<string, number> = {};
  for (const row of boxRepository.getUserMedals(userId)) {
    map[row.medal_id] = row.count;
  }
  return map;
}

/** 主人态勋章墙：全部勋章 + 收集数量 / 阈值 / 点亮状态 */
export function getMyMedals(userId: string): MyMedalView[] {
  const mine = countMap(userId);
  return medalRepository.all().map((m) => ({
    medal_id: m.medal_id,
    name: m.name,
    rarity: m.rarity,
    drop_rate: m.drop_rate,
    light_threshold: m.light_threshold,
    count: mine[m.medal_id] ?? 0,
    lit: (mine[m.medal_id] ?? 0) >= m.light_threshold,
  }));
}

/** 客人态勋章墙：仅已点亮 */
export function getUserMedals(userId: string): PublicMedalView[] {
  const mine = countMap(userId);
  return medalRepository
    .all()
    .map((m) => {
      const count = mine[m.medal_id] ?? 0;
      return {
        medal_id: m.medal_id,
        name: m.name,
        rarity: m.rarity,
        count,
        lit: count >= m.light_threshold,
      };
    })
    .filter((m) => m.lit);
}
