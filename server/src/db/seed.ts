/* ============================================================
   种子数据（03 8.3）：冷启动生成
   - 5 真人测试账号 + 25 机器人账号
   - 8 枚勋章（同步 demo/medals.js 的 m1–m8）
   - 机器人预置发帖 / 投票 / 评论 / 采纳闭环 / 勋章收集
   幂等：每次运行清空重建。
   运行：npm run seed
   ============================================================ */
import { getDb } from './connection.js';
import type { Rarity, VoteOption } from '../types/index.js';

const now = Math.floor(Date.now() / 1000);
const MIN = 60;
const HOUR = 3600;
const DAY = 86400;

function db() {
  return getDb();
}

/* ---------- 勋章库（与 demo/medals.js 的 MEDALS 保持同步） ---------- */
const MEDALS: { medal_id: string; name: string; rarity: Rarity; drop_rate: number; light_threshold: number }[] = [
  { medal_id: 'm1', name: '设计师', rarity: 'common', drop_rate: 40, light_threshold: 3 },
  { medal_id: 'm2', name: '审阅官', rarity: 'common', drop_rate: 38, light_threshold: 3 },
  { medal_id: 'm3', name: '星推官', rarity: 'common', drop_rate: 30, light_threshold: 4 },
  { medal_id: 'm4', name: '洞察者', rarity: 'rare', drop_rate: 14, light_threshold: 2 },
  { medal_id: 'm5', name: '研究员', rarity: 'rare', drop_rate: 12, light_threshold: 2 },
  { medal_id: 'm6', name: '守护使', rarity: 'rare', drop_rate: 10, light_threshold: 2 },
  { medal_id: 'm7', name: '甜心糖', rarity: 'epic', drop_rate: 6, light_threshold: 1 },
  { medal_id: 'm8', name: '蜜桃派', rarity: 'epic', drop_rate: 4, light_threshold: 1 },
];

/* ---------- 真人测试账号（PRD 2.1-A） ---------- */
const REAL_ACCOUNTS = [
  { user_id: 'u01', username: '小北', initial: '小', color: 4 },
  { user_id: 'u02', username: '阿柚', initial: '阿', color: 1 },
  { user_id: 'u03', username: '山雀', initial: '山', color: 7 },
  { user_id: 'u04', username: '晚风', initial: '晚', color: 6 },
  { user_id: 'u05', username: '冬至', initial: '冬', color: 3 },
];

/* ---------- 机器人账号（25 个） ---------- */
const BOT_NAMES = [
  '丁一', '阿栗', '老周', '麦子', '青禾', '林深', '小满', '白露', '半夏', '山茶',
  '云雀', '青柠', '木棉', '星野', '时雨', '南枝', '北屿', '清风', '拾光', '未央',
  '初雪', '暖阳', '清欢', '远方', '归零',
];
const BOTS = BOT_NAMES.map((name, i) => ({
  user_id: `b${String(i + 1).padStart(2, '0')}`,
  username: name,
  initial: name[0],
  color: (i % 8) + 1,
}));

/* ---------- 卡片种子定义 ---------- */
interface SeedComment {
  author: string; // user_id
  vote: VoteOption;
  text?: string;
}

interface SeedCard {
  feed_id: string;
  owner: string;
  title: string | null;
  a: string;
  b: string;
  tags: string[];
  status: 'ongoing' | 'ended';
  end_type?: 'adopted' | 'timeout';
  ago: number; // 距 now 的秒数
  comments: SeedComment[];
  adopted_author?: string; // end_type=adopted 时，被采纳者
}

const CARDS: SeedCard[] = [
  // ---- u01 自己的预置卡（主人态演示：3 条评论，待打赏盲盒 1）----
  {
    feed_id: 'f_seed_1', owner: 'u01', title: '换工作城市：去杭州，还是留在成都？',
    a: '去杭州，机会更多', b: '留在成都，生活舒服', tags: ['职场', '生活'],
    status: 'ongoing', ago: 8 * MIN,
    comments: [
      { author: 'b01', vote: 'b', text: '成都的生活成本低，先把日子过舒服，机会可以慢慢找。' },
      { author: 'b02', vote: 'a', text: '杭州的行业密度高，前三年履历涨得快。' },
      { author: 'b03', vote: 'none', text: '先拿到两边的 offer 再比，没 offer 都是空想。' },
    ],
  },
  // ---- 机器人 ongoing 卡片（广场时间线）----
  {
    feed_id: 'f_seed_2', owner: 'b04', title: '午饭吃什么，纠结一上午了',
    a: '黄焖鸡米饭', b: '麻辣香锅', tags: ['生活'], status: 'ongoing', ago: 25 * MIN,
    comments: [
      { author: 'b05', vote: 'a', text: '黄焖鸡下饭，稳妥不出错。' },
      { author: 'b06', vote: 'b' },
      { author: 'b07', vote: 'a', text: '别选香锅，下午开会一身味。' },
      { author: 'b08', vote: 'b', text: '香锅才是灵魂，加份方便面。' },
    ],
  },
  {
    feed_id: 'f_seed_3', owner: 'b09', title: '换手机，纠结 Pro 还是标准版',
    a: 'Pro 顶配，一步到位', b: '标准版够用，省两千', tags: ['数码'], status: 'ongoing', ago: 2 * HOUR,
    comments: [
      { author: 'b10', vote: 'a', text: '数码产品买新不买旧，预算够就上 Pro。' },
      { author: 'b11', vote: 'b', text: '两千块吃一年外卖不香吗。' },
      { author: 'b12', vote: 'a' },
      { author: 'b13', vote: 'b', text: '拍照党才需要 Pro，日常标准版完全够。' },
      { author: 'b14', vote: 'none', text: '等下一代，现在都不香。' },
    ],
  },
  {
    feed_id: 'f_seed_4', owner: 'b15', title: '周末到底出去爬山还是宅家',
    a: '爬山，动起来', b: '宅家，补觉刷剧', tags: ['生活'], status: 'ongoing', ago: 5 * HOUR,
    comments: [
      { author: 'b16', vote: 'a', text: '久坐一周了，出去透透气。' },
      { author: 'b17', vote: 'b' },
      { author: 'b18', vote: 'a' },
    ],
  },
  {
    feed_id: 'f_seed_5', owner: 'b19', title: '业余学英语还是学日语',
    a: '英语，通用性强', b: '日语，兴趣驱动', tags: ['学习'], status: 'ongoing', ago: 8 * HOUR,
    comments: [
      { author: 'b20', vote: 'a', text: '英语天花板高，职场加成大。' },
      { author: 'b21', vote: 'b', text: '看番看剧直接受益，学起来不痛苦。' },
      { author: 'b22', vote: 'a' },
      { author: 'b23', vote: 'b', text: '兴趣是最好的老师。' },
    ],
  },
  {
    feed_id: 'f_seed_6', owner: 'b24', title: '租房：市区小单间还是郊区大两居',
    a: '市区，通勤短', b: '郊区，住得爽', tags: ['生活', '职场'], status: 'ongoing', ago: 12 * HOUR,
    comments: [
      { author: 'b25', vote: 'a', text: '通勤时间也是成本，年轻别浪费在路上。' },
      { author: 'b01', vote: 'b', text: '住得舒服幸福感高，郊区地铁也方便。' },
      { author: 'b02', vote: 'a' },
      { author: 'b03', vote: 'b' },
      { author: 'b04', vote: 'none', text: '看你是加班多还是在家时间多。' },
    ],
  },
  {
    feed_id: 'f_seed_7', owner: 'b05', title: '春节去哪儿，还没定下来',
    a: '回家过年', b: '出国旅行', tags: ['生活'], status: 'ongoing', ago: 20 * HOUR,
    comments: [
      { author: 'b06', vote: 'a', text: '一年就这一次，还是回家吧。' },
      { author: 'b07', vote: 'b', text: '错峰出国，机票便宜人还少。' },
      { author: 'b08', vote: 'a' },
    ],
  },
  {
    feed_id: 'f_seed_8', owner: 'b09', title: '健身入门：跑步还是撸铁',
    a: '跑步，简单易坚持', b: '撸铁，塑形更快', tags: ['运动'], status: 'ongoing', ago: 26 * HOUR,
    comments: [
      { author: 'b10', vote: 'b', text: '想变好看就撸铁，跑步主要练心肺。' },
      { author: 'b11', vote: 'a', text: '新手跑步门槛最低，先动起来再说。' },
      { author: 'b12', vote: 'b' },
    ],
  },
  {
    feed_id: 'f_seed_9', owner: 'b13', title: '要不要养只猫',
    a: '养，治愈', b: '不养，麻烦', tags: ['生活'], status: 'ongoing', ago: 30 * HOUR,
    comments: [
      { author: 'b14', vote: 'a', text: '养了之后幸福感爆棚，铲屎算什么。' },
      { author: 'b15', vote: 'a' },
      { author: 'b16', vote: 'b', text: '出差旅游都是牵绊，想清楚。' },
    ],
  },
  {
    feed_id: 'f_seed_10', owner: 'b17', title: '裸辞创业还是继续苟着',
    a: '冲一把，创业', b: '稳一手，先苟', tags: ['职场'], status: 'ongoing', ago: 40 * HOUR,
    comments: [
      { author: 'b18', vote: 'b', text: '大环境不好，先存点粮草。' },
      { author: 'b19', vote: 'a', text: '年轻就是本钱，输了重来。' },
      { author: 'b20', vote: 'b' },
      { author: 'b21', vote: 'a', text: '先兼职试水，别裸辞。' },
    ],
  },
  // ---- 采纳闭环（已结束，演示勋章流转）----
  {
    feed_id: 'f_seed_11', owner: 'b22', title: '送朋友生日礼物送什么',
    a: '数码小物', b: '手工手作', tags: ['生活'], status: 'ended', end_type: 'adopted', ago: 2 * DAY,
    comments: [
      { author: 'b23', vote: 'b', text: '手工的更有心意，对方会记住。' },
      { author: 'b24', vote: 'a', text: '实用的数码不容易闲置。' },
      { author: 'b25', vote: 'b' },
    ],
    adopted_author: 'b23',
  },
  {
    feed_id: 'f_seed_12', owner: 'b01', title: '要不要报个线上课程',
    a: '报，逼自己学', b: '不报，容易吃灰', tags: ['学习'], status: 'ended', end_type: 'adopted', ago: 3 * DAY,
    comments: [
      { author: 'b02', vote: 'a', text: '有老师带和有同伴，坚持率高。' },
      { author: 'b03', vote: 'b' },
    ],
    adopted_author: 'b02',
  },
  {
    feed_id: 'f_seed_13', owner: 'b04', title: '第一份工作选大厂还是创业公司',
    a: '大厂，镀金', b: '创业公司，成长快', tags: ['职场'], status: 'ended', end_type: 'adopted', ago: 5 * DAY,
    comments: [
      { author: 'b05', vote: 'b', text: '创业公司逼你全能，前几年成长最快。' },
      { author: 'b06', vote: 'a' },
      { author: 'b07', vote: 'b', text: '大厂螺丝钉，容易温水煮青蛙。' },
    ],
    adopted_author: 'b05',
  },
  // ---- 超时结束（无人采纳）----
  {
    feed_id: 'f_seed_14', owner: 'b08', title: '中午去哪家面馆',
    a: '楼下那家', b: '街角那家', tags: ['生活'], status: 'ended', end_type: 'timeout', ago: 4 * DAY,
    comments: [
      { author: 'b09', vote: 'a' },
      { author: 'b10', vote: 'b', text: '街角的面更筋道。' },
    ],
  },
  {
    feed_id: 'f_seed_15', owner: 'b11', title: '平板买不买',
    a: '买，生产力', b: '不买，盖泡面', tags: ['数码'], status: 'ended', end_type: 'timeout', ago: 6 * DAY,
    comments: [
      { author: 'b12', vote: 'a', text: '看文档记笔记挺香。' },
      { author: 'b13', vote: 'b', text: '买前生产力买后爱奇艺。' },
      { author: 'b14', vote: 'a' },
    ],
  },
];

/* ---------- 机器人已收集勋章（让他人主页勋章墙有内容） ---------- */
const BOT_MEDALS: Record<string, { medal_id: string; count: number }[]> = {
  b01: [{ medal_id: 'm1', count: 3 }, { medal_id: 'm2', count: 3 }, { medal_id: 'm3', count: 4 }, { medal_id: 'm6', count: 2 }],
  b02: [{ medal_id: 'm1', count: 3 }, { medal_id: 'm4', count: 2 }, { medal_id: 'm7', count: 1 }],
  b03: [{ medal_id: 'm2', count: 3 }, { medal_id: 'm5', count: 2 }],
  b04: [{ medal_id: 'm3', count: 4 }, { medal_id: 'm8', count: 1 }],
  b05: [{ medal_id: 'm1', count: 3 }, { medal_id: 'm3', count: 4 }, { medal_id: 'm4', count: 2 }],
  b06: [{ medal_id: 'm2', count: 3 }, { medal_id: 'm6', count: 2 }],
  b07: [{ medal_id: 'm7', count: 1 }, { medal_id: 'm1', count: 3 }],
  b08: [{ medal_id: 'm5', count: 2 }, { medal_id: 'm2', count: 3 }],
  b09: [{ medal_id: 'm3', count: 4 }, { medal_id: 'm8', count: 1 }],
  b10: [{ medal_id: 'm4', count: 2 }, { medal_id: 'm1', count: 3 }],
  b11: [{ medal_id: 'm6', count: 2 }, { medal_id: 'm3', count: 4 }],
  b12: [{ medal_id: 'm1', count: 3 }, { medal_id: 'm7', count: 1 }],
};

function run() {
  const database = db();
  const insertAccount = database.prepare(
    'INSERT INTO account (user_id, username, password, avatar, is_bot, claimed_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  );
  const insertMedal = database.prepare(
    'INSERT INTO medal (medal_id, name, rarity, drop_rate, light_threshold, image) VALUES (?, ?, ?, ?, ?, NULL)',
  );
  const insertFeed = database.prepare(
    `INSERT INTO feed (feed_id, owner_id, title, option_a, option_b, images, tags, status, end_type, vote_a, vote_b, vote_none, vote_count, reason_count, created_at, expire_at, ended_at, final_vote)
     VALUES (@feed_id, @owner_id, @title, @option_a, @option_b, NULL, @tags, @status, @end_type, @vote_a, @vote_b, @vote_none, @vote_count, @reason_count, @created_at, @expire_at, @ended_at, @final_vote)`,
  );
  const insertComment = database.prepare(
    'INSERT INTO comment (comment_id, feed_id, author_id, vote, text, status, is_adopted, created_at, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)',
  );

  database.exec('DELETE FROM comment; DELETE FROM feed; DELETE FROM user_medal; DELETE FROM user_box; DELETE FROM medal; DELETE FROM account;');

  // 勋章
  for (const m of MEDALS) insertMedal.run(m.medal_id, m.name, m.rarity, m.drop_rate, m.light_threshold);

  // 账号
  for (const a of REAL_ACCOUNTS) {
    insertAccount.run(a.user_id, a.username, '123456', JSON.stringify({ initial: a.initial, color: a.color }), 0, null, now - 30 * DAY);
  }
  for (const b of BOTS) {
    insertAccount.run(b.user_id, b.username, null, JSON.stringify({ initial: b.initial, color: b.color }), 1, null, now - 30 * DAY);
  }

  // 发帖 + 评论 + 盲盒/勋章流转
  const boxDelta: Record<string, number> = {}; // 待打赏盲盒（发帖 +1，采纳 -1）
  const pendingDelta: Record<string, number> = {}; // 待拆盲盒（被采纳 +1）

  for (const card of CARDS) {
    const createdAt = now - card.ago;
    const comments = card.comments;
    const voteA = comments.filter((c) => c.vote === 'a').length;
    const voteB = comments.filter((c) => c.vote === 'b').length;
    const voteNone = comments.filter((c) => c.vote === 'none').length;
    const reasonCount = comments.filter((c) => c.text && c.text.trim()).length;

    const finalVote =
      card.end_type === 'adopted' && card.adopted_author
        ? card.comments.find((c) => c.author === card.adopted_author)?.vote ?? null
        : null;

    insertFeed.run({
      feed_id: card.feed_id,
      owner_id: card.owner,
      title: card.title,
      option_a: card.a,
      option_b: card.b,
      tags: JSON.stringify(card.tags),
      status: card.status,
      end_type: card.end_type ?? null,
      vote_a: voteA,
      vote_b: voteB,
      vote_none: voteNone,
      vote_count: comments.length,
      reason_count: reasonCount,
      created_at: createdAt,
      expire_at: createdAt + 259200,
      ended_at: card.status === 'ended' ? createdAt + Math.floor(card.ago / 2) : null,
      final_vote: finalVote,
    });

    boxDelta[card.owner] = (boxDelta[card.owner] ?? 0) + 1; // 发帖 → 待打赏 +1

    comments.forEach((c, i) => {
      const isAdopted = card.end_type === 'adopted' && c.author === card.adopted_author;
      insertComment.run(
        `c_${card.feed_id}_${i + 1}`,
        card.feed_id,
        c.author,
        c.vote,
        c.text && c.text.trim() ? c.text : null,
        'normal',
        isAdopted ? 1 : 0,
        createdAt + (i + 1) * MIN,
      );
    });

    if (card.end_type === 'adopted' && card.adopted_author) {
      boxDelta[card.owner] -= 1; // 采纳 → 待打赏 -1
      pendingDelta[card.adopted_author] = (pendingDelta[card.adopted_author] ?? 0) + 1; // 被采纳 → 待拆 +1
    }
  }

  // user_box
  const upsertBox = database.prepare(
    'INSERT INTO user_box (user_id, count, pending_count) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET count = count + excluded.count, pending_count = pending_count + excluded.pending_count',
  );
  const boxUsers = new Set<string>([...Object.keys(boxDelta), ...Object.keys(pendingDelta)]);
  for (const uid of boxUsers) {
    upsertBox.run(uid, Math.max(0, boxDelta[uid] ?? 0), pendingDelta[uid] ?? 0);
  }

  // user_medal（机器人预置收集 + 被采纳者已拆开部分）
  const insertUserMedal = database.prepare(
    'INSERT INTO user_medal (user_id, medal_id, count, first_obtained_at) VALUES (?, ?, ?, ?)',
  );
  for (const [uid, list] of Object.entries(BOT_MEDALS)) {
    for (const item of list) {
      insertUserMedal.run(uid, item.medal_id, item.count, now - 10 * DAY);
    }
  }

  const accountCount = database.prepare('SELECT COUNT(*) AS n FROM account').get() as { n: number };
  const feedCount = database.prepare('SELECT COUNT(*) AS n FROM feed').get() as { n: number };
  const commentCount = database.prepare('SELECT COUNT(*) AS n FROM comment').get() as { n: number };
  console.log(`种子数据完成：账号 ${accountCount.n}（真人 5 + 机器人 ${accountCount.n - 5}）、卡片 ${feedCount.n}、评论 ${commentCount.n}`);
}

run();
