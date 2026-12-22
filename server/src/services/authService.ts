import { accountRepository } from '../repositories/account.js';
import { signToken } from '../middleware/auth.js';
import { AppError, ErrorCode } from '../errors.js';

export interface ClaimedUser {
  user_id: string;
  username: string;
  avatar: string;
}

/** 领取测试账号：随机分配 1 个未被领取的真人账号，签 JWT */
export function claimAccount(): { token: string; user: ClaimedUser } {
  const unclaimed = accountRepository.listUnclaimedReal();
  if (!unclaimed.length) {
    throw new AppError(ErrorCode.ACCOUNT_EXHAUSTED, '测试账号已被领完，请稍后再试', 409);
  }
  const picked = unclaimed[Math.floor(Math.random() * unclaimed.length)];
  const now = Math.floor(Date.now() / 1000);
  accountRepository.markClaimed(picked.user_id, now);
  const token = signToken(picked.user_id);
  return {
    token,
    user: { user_id: picked.user_id, username: picked.username, avatar: picked.avatar },
  };
}

/** 当前账号信息（含盲盒、勋章汇总） */
export function getMe(userId: string) {
  const account = accountRepository.findById(userId);
  if (!account) {
    throw new AppError(ErrorCode.INVALID_TOKEN, '账号不存在或已失效', 401);
  }
  return {
    user_id: account.user_id,
    username: account.username,
    avatar: account.avatar,
    is_bot: account.is_bot,
  };
}
