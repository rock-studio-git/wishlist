import type { Medal } from '../types/index.js';

/** 按 drop_rate 权重归一化抽 1 枚勋章；库为空或权重全非法返回 null */
export function drawMedal(medals: Medal[]): Medal | null {
  const pool = medals.filter((m) => m.drop_rate > 0);
  if (!pool.length) return null;
  const total = pool.reduce((sum, m) => sum + m.drop_rate, 0);
  let roll = Math.random() * total;
  for (const m of pool) {
    roll -= m.drop_rate;
    if (roll < 0) return m;
  }
  return pool[pool.length - 1];
}
