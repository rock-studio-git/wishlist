import { boxRepository } from '../repositories/box.js';
import { medalRepository } from '../repositories/medal.js';
import { getDb } from '../db/connection.js';
import { drawMedal } from './draw.js';
import { AppError, ErrorCode } from '../errors.js';
import type { Medal } from '../types/index.js';

/** 我的盲盒：{ box_count 待打赏, pending_count 待拆 } */
export function getMyBox(userId: string) {
  return {
    box_count: boxRepository.getBoxCount(userId),
    pending_count: boxRepository.getPendingCount(userId),
  };
}

/** 拆盲盒：待拆 -1 → 抽 1 枚 → 已收集 +1（同一事务） */
export function openBox(userId: string): { medal: Pick<Medal, 'medal_id' | 'name' | 'rarity' | 'drop_rate' | 'light_threshold'> } {
  const pending = boxRepository.getPendingCount(userId);
  if (pending <= 0) {
    throw new AppError(ErrorCode.BOX_EMPTY, '没有待拆的盲盒，先去帮别人做决定吧', 409);
  }
  const medals = medalRepository.all();
  if (!medals.length) {
    throw new AppError(ErrorCode.MEDAL_NOT_CONFIGURED, '勋章库未配置，请运营先配置', 500);
  }
  const medal = drawMedal(medals);
  if (!medal) {
    throw new AppError(ErrorCode.MEDAL_NOT_CONFIGURED, '勋章权重配置非法，请运营修正', 500);
  }
  const now = Math.floor(Date.now() / 1000);
  const tx = getDb().transaction(() => {
    boxRepository.incrementPending(userId, -1);
    boxRepository.addUserMedal(userId, medal.medal_id, 1, now);
  });
  tx();
  return {
    medal: {
      medal_id: medal.medal_id,
      name: medal.name,
      rarity: medal.rarity,
      drop_rate: medal.drop_rate,
      light_threshold: medal.light_threshold,
    },
  };
}
