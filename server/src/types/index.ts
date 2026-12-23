/* ============================================================
   共享领域类型（前后端可复用；字段语义以 PRD 为准）
   03 技术开发文档 4.2 的 SQLite 落地 → TS 类型
   ============================================================ */

export type Rarity = 'common' | 'rare' | 'epic';
export type FeedStatus = 'ongoing' | 'ended';
export type EndType = 'adopted' | 'timeout' | 'fill';
export type VoteOption = 'a' | 'b' | 'none';
export type CommentStatus = 'normal' | 'withdrawn' | 'deleted';

export interface Account {
  user_id: string;
  username: string;
  password: string | null;
  avatar: string; // JSON 串 {"initial":"小","color":4}
  is_bot: 0 | 1;
  claimed_at: number | null;
  created_at: number;
}

export interface Feed {
  feed_id: string;
  owner_id: string;
  title: string | null;
  option_a: string;
  option_b: string;
  images: string | null;
  tags: string | null;
  status: FeedStatus;
  end_type: EndType | null;
  vote_a: number;
  vote_b: number;
  vote_none: number;
  vote_count: number;
  reason_count: number;
  created_at: number;
  expire_at: number;
  ended_at: number | null;
  final_vote: VoteOption | null;
}

export interface Comment {
  comment_id: string;
  feed_id: string;
  author_id: string;
  vote: VoteOption;
  text: string | null;
  status: CommentStatus;
  is_adopted: 0 | 1;
  created_at: number;
  deleted_at: number | null;
}

export interface Medal {
  medal_id: string;
  name: string;
  rarity: Rarity;
  drop_rate: number;
  light_threshold: number;
  image: string | null;
}

export interface UserBox {
  user_id: string;
  count: number;
}

export interface UserMedal {
  user_id: string;
  medal_id: string;
  count: number;
  first_obtained_at: number;
}
