-- 愿望清单（Wishlist）SQLite 建表脚本
-- 字段语义以 PRD（01）为准，本脚本只做 SQLite 落地（03 技术开发文档 4.2）
-- 约定：主键 TEXT（UUID）；布尔 INTEGER 0/1；JSON 存 TEXT；时间 Unix 秒 INTEGER

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS account (
  user_id    TEXT PRIMARY KEY,
  username   TEXT UNIQUE NOT NULL,
  password   TEXT,
  avatar     TEXT NOT NULL,              -- JSON 串 {"initial":"小","color":4}
  is_bot     INTEGER NOT NULL DEFAULT 0, -- 0 真人 / 1 机器人
  claimed_at INTEGER,                    -- 领取时间（demo 期手动领取追踪，NULL=未领取）
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS feed (
  feed_id      TEXT PRIMARY KEY,
  owner_id     TEXT NOT NULL REFERENCES account(user_id),
  title        TEXT,
  option_a     TEXT NOT NULL,
  option_b     TEXT NOT NULL,
  images       TEXT,                     -- JSON 数组
  tags         TEXT,                     -- JSON 数组（<=3）
  status       TEXT NOT NULL CHECK(status IN ('ongoing','ended')),
  end_type     TEXT CHECK(end_type IN ('adopted','timeout','fill')),
  vote_a       INTEGER NOT NULL DEFAULT 0,
  vote_b       INTEGER NOT NULL DEFAULT 0,
  vote_none    INTEGER NOT NULL DEFAULT 0,
  vote_count   INTEGER NOT NULL DEFAULT 0, -- 参与数 = a+b+none
  reason_count INTEGER NOT NULL DEFAULT 0, -- 评论数 = 理由非空条数
  created_at   INTEGER NOT NULL,
  expire_at    INTEGER NOT NULL,           -- created_at + 259200（72h）
  ended_at     INTEGER,
  final_vote   TEXT CHECK(final_vote IN ('a','b','none')) -- 最终选择（采纳/回填时有效）
);
CREATE INDEX IF NOT EXISTS idx_feed_status_created ON feed(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feed_owner ON feed(owner_id);

CREATE TABLE IF NOT EXISTS comment (
  comment_id  TEXT PRIMARY KEY,
  feed_id     TEXT NOT NULL REFERENCES feed(feed_id),
  author_id   TEXT NOT NULL REFERENCES account(user_id),
  vote        TEXT NOT NULL CHECK(vote IN ('a','b','none')),
  text        TEXT,                     -- 理由（<=300 字）
  status      TEXT NOT NULL CHECK(status IN ('normal','withdrawn','deleted')),
  is_adopted  INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL,
  deleted_at  INTEGER
);
-- 一人一票：normal / withdrawn 占位（撤回后可重投=更新此行），deleted 不占位（可重新投=新建）
CREATE UNIQUE INDEX IF NOT EXISTS idx_comment_feed_author
  ON comment(feed_id, author_id) WHERE status IN ('normal','withdrawn');
CREATE INDEX IF NOT EXISTS idx_comment_feed_created ON comment(feed_id, created_at);
CREATE INDEX IF NOT EXISTS idx_comment_feed_adopted ON comment(feed_id, is_adopted DESC, created_at DESC);

CREATE TABLE IF NOT EXISTS medal (
  medal_id         TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  rarity           TEXT NOT NULL CHECK(rarity IN ('common','rare','epic')),
  drop_rate        INTEGER NOT NULL CHECK(drop_rate > 0),       -- 开出权重
  light_threshold  INTEGER NOT NULL CHECK(light_threshold > 0), -- 点亮阈值
  image            TEXT                                         -- 资源标识；demo 期可空（前端按 medal_id 内建渲染）
);

CREATE TABLE IF NOT EXISTS user_box (
  user_id       TEXT PRIMARY KEY REFERENCES account(user_id),
  count         INTEGER NOT NULL DEFAULT 0 CHECK(count >= 0), -- 待打赏盲盒数（主人）
  pending_count INTEGER NOT NULL DEFAULT 0 CHECK(pending_count >= 0) -- 待拆盲盒数（客人）
);

CREATE TABLE IF NOT EXISTS user_medal (
  user_id           TEXT NOT NULL REFERENCES account(user_id),
  medal_id          TEXT NOT NULL REFERENCES medal(medal_id),
  count             INTEGER NOT NULL DEFAULT 0 CHECK(count >= 0),
  first_obtained_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, medal_id)
);
