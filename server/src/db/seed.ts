/* ============================================================
   种子数据（03 8.3）：冷启动生成
   - 5 真人测试账号（u01–u05，供测试人员随机领取）
   - 5 个丰满机器人账号（b01–b05，各带完整人设）
   - 8 枚勋章（同步 demo/medals.js 的 m1–m8）
   - 40 张机器人帖子（含真实图片）、约 135 条互相评论、
     采纳 / 超时 / 回填闭环、勋章收集、待打赏 / 待拆盲盒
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

/* ---------- 真人测试账号（PRD 2.1-A，测试人员随机领取） ---------- */
const REAL_ACCOUNTS = [
  { user_id: 'u01', username: '小北', initial: '小', color: 4 },
  { user_id: 'u02', username: '阿柚', initial: '阿', color: 1 },
  { user_id: 'u03', username: '山雀', initial: '山', color: 7 },
  { user_id: 'u04', username: '晚风', initial: '晚', color: 6 },
  { user_id: 'u05', username: '冬至', initial: '冬', color: 3 },
];

/* ---------- 机器人账号（5 个，各带完整人设） ---------- */
const ROBOTS = [
  { user_id: 'b01', username: '阿澈', initial: '阿', color: 1 },
  { user_id: 'b02', username: '苏苏', initial: '苏', color: 5 },
  { user_id: 'b03', username: '大熊', initial: '大', color: 3 },
  { user_id: 'b04', username: '米粒', initial: '米', color: 2 },
  { user_id: 'b05', username: '老徐', initial: '老', color: 7 },
];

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
  images?: string[]; // 真实图片（相对 demo/ 的路径）
  status: 'ongoing' | 'ended';
  end_type?: 'adopted' | 'timeout' | 'fill';
  ago: number; // 距 now 的秒数
  comments: SeedComment[];
  adopted_author?: string; // end_type=adopted 时，被采纳者
  final_vote?: VoteOption; // end_type=fill 时，主人回填的结果
}

const CARDS: SeedCard[] = [
  // ===================== b01 阿澈（程序员 / 数码控） =====================
  {
    feed_id: 'f01', owner: 'b01', title: '换新耳机，降噪还是音质优先？',
    a: '主动降噪，通勤刚需', b: '音质优先，在家听得久', tags: ['数码'],
    images: ['assets/images/headphones.jpg'], status: 'ongoing', ago: 35 * MIN,
    comments: [
      { author: 'b02', vote: 'a', text: '通勤地铁噪音太大，降噪一开世界清净。' },
      { author: 'b03', vote: 'b', text: '在家撸铁听歌，音质才是灵魂。' },
      { author: 'b04', vote: 'b', text: '听歌看剧都香，音质好心情好。' },
      { author: 'b05', vote: 'a', text: '降噪是刚需，开会通勤都能用。' },
    ],
  },
  {
    feed_id: 'f02', owner: 'b01', title: '手机该不该一年一换？',
    a: '换，尝鲜新功能', b: '不换，够用就行', tags: ['数码'],
    images: ['assets/images/phone.jpg'], status: 'ongoing', ago: 3 * HOUR,
    comments: [
      { author: 'b02', vote: 'b', text: '手机更新都是挤牙膏，两年一换才划算。' },
      { author: 'b03', vote: 'a', text: '新机手感爽，我忍不住。' },
      { author: 'b04', vote: 'b', text: '省下的钱吃火锅不香吗。' },
      { author: 'b05', vote: 'b', text: '能用就继续用，别被消费主义带跑。' },
    ],
  },
  {
    feed_id: 'f03', owner: 'b01', title: '桌面改造，机械键盘还是人体工学？',
    a: '机械键盘，敲起来爽', b: '人体工学，护手腕', tags: ['数码', '生活'],
    images: ['assets/images/desk.jpg'], status: 'ongoing', ago: 9 * HOUR,
    comments: [
      { author: 'b02', vote: 'a', text: '机械键盘的咔哒声太上头了。' },
      { author: 'b03', vote: 'b', text: '码农手腕要紧，别省这个钱。' },
      { author: 'b04', vote: 'a', text: '好看就完事了，键盘是桌搭灵魂。' },
      { author: 'b05', vote: 'none', text: '看预算再定，别为了爽透支。' },
    ],
  },
  {
    feed_id: 'f04', owner: 'b01', title: '想学门新语言，Go 还是 Rust？',
    a: 'Go，工程化成熟', b: 'Rust，性能天花板', tags: ['学习'],
    images: ['assets/images/books.jpg'], status: 'ongoing', ago: 18 * HOUR,
    comments: [
      { author: 'b02', vote: 'a', text: 'Go 上手快，写起来不费劲。' },
      { author: 'b03', vote: 'b', text: '要学就学最硬核的。' },
      { author: 'b05', vote: 'a', text: '找工作 Go 的岗位更多，务实点。' },
    ],
  },
  {
    feed_id: 'f05', owner: 'b01', title: '午休时间该刷题还是休息？',
    a: '刷题，提升自己', b: '休息，别内卷', tags: ['职场'],
    status: 'ongoing', ago: 26 * HOUR,
    comments: [
      { author: 'b02', vote: 'b', text: '午休不睡下午崩，效率更重要。' },
      { author: 'b03', vote: 'b', text: '身体是革命本钱。' },
      { author: 'b05', vote: 'a', text: '年轻多攒点本钱，别怕卷。' },
    ],
  },
  {
    feed_id: 'f06', owner: 'b01', title: '显示器选 27 还是 32？',
    a: '27 够用', b: '32 沉浸', tags: ['数码'],
    images: ['assets/images/desk.jpg'], status: 'ended', end_type: 'timeout', ago: 4 * DAY,
    comments: [
      { author: 'b02', vote: 'b', text: '32 寸分屏写代码太爽了。' },
      { author: 'b03', vote: 'a', text: '桌子小就 27，别硬上。' },
      { author: 'b04', vote: 'a', text: '27 刚刚好，32 脖子累。' },
    ],
  },
  {
    feed_id: 'f07', owner: 'b01', title: '要不要买台相机记录生活？',
    a: '买，记录生活', b: '不买，手机够用', tags: ['数码', '生活'],
    images: ['assets/images/camera.jpg'], status: 'ended', end_type: 'adopted', ago: 5 * DAY,
    comments: [
      { author: 'b02', vote: 'a', text: '相机拍出来的质感手机比不了，我教你拍。' },
      { author: 'b03', vote: 'b', text: '买来吃灰的概率九成。' },
      { author: 'b04', vote: 'a', text: '出去玩拍美照太值得了。' },
      { author: 'b05', vote: 'b', text: '先用手机构图练起来再说。' },
    ],
    adopted_author: 'b02',
  },
  {
    feed_id: 'f08', owner: 'b01', title: '要不要搞台 iPad 当副屏？',
    a: '搞，提升效率', b: '不搞，吃灰', tags: ['数码'],
    images: ['assets/images/tablet.jpg'], status: 'ended', end_type: 'adopted', ago: 6 * DAY,
    comments: [
      { author: 'b02', vote: 'a', text: '当副屏和画板都香。' },
      { author: 'b03', vote: 'b', text: '大概率变泡面盖。' },
      { author: 'b04', vote: 'b', text: '平板最终都是追剧神器。' },
      { author: 'b05', vote: 'a', text: '当第二屏开会看资料很实用。' },
    ],
    adopted_author: 'b05',
  },

  // ===================== b02 苏苏（设计师 / 生活美学） =====================
  {
    feed_id: 'f09', owner: 'b02', title: '客厅改造，极简风还是复古风？',
    a: '极简，耐看', b: '复古，有味道', tags: ['生活', '家居'],
    images: ['assets/images/livingroom.jpg'], status: 'ongoing', ago: 55 * MIN,
    comments: [
      { author: 'b01', vote: 'a', text: '极简不容易乱，收拾省心。' },
      { author: 'b03', vote: 'a', text: '男生还是喜欢清爽点。' },
      { author: 'b04', vote: 'b', text: '复古暖调拍照绝了。' },
    ],
  },
  {
    feed_id: 'f10', owner: 'b02', title: '春天到了，养盆什么绿植？',
    a: '龟背竹，好养活', b: '琴叶榕，颜值高', tags: ['生活'],
    images: ['assets/images/plants.jpg'], status: 'ongoing', ago: 5 * HOUR,
    comments: [
      { author: 'b01', vote: 'a', text: '新手友好，别选难伺候的。' },
      { author: 'b03', vote: 'b', text: '琴叶榕摆客厅气场足。' },
      { author: 'b04', vote: 'a', text: '龟背竹真的怎么养都活。' },
    ],
  },
  {
    feed_id: 'f11', owner: 'b02', title: '五一去哪儿玩？',
    a: '海边躺平', b: '山里吸氧', tags: ['生活', '旅行'],
    images: ['assets/images/beach.jpg', 'assets/images/mountain.jpg'], status: 'ongoing', ago: 12 * HOUR,
    comments: [
      { author: 'b01', vote: 'b', text: '山里人少清净，适合放空。' },
      { author: 'b03', vote: 'b', text: '爬山撸腿，海边没意思。' },
      { author: 'b04', vote: 'a', text: '海边拍照出片率最高。' },
      { author: 'b05', vote: 'none', text: '看年假剩多少，别太赶。' },
    ],
  },
  {
    feed_id: 'f12', owner: 'b02', title: '新相机第一次扫街拍什么？',
    a: '人像', b: '街景', tags: ['生活', '摄影'],
    images: ['assets/images/camera.jpg'], status: 'ongoing', ago: 20 * HOUR,
    comments: [
      { author: 'b01', vote: 'b', text: '街景练构图，人像难抓。' },
      { author: 'b03', vote: 'a', text: '拍人像最有成就感。' },
      { author: 'b05', vote: 'b', text: '先拍熟悉的老街，熟了再上难度。' },
    ],
  },
  {
    feed_id: 'f13', owner: 'b02', title: '秋天通勤穿搭，选哪套？',
    a: '风衣，利落', b: '卫衣叠穿，舒服', tags: ['生活', '穿搭'],
    images: ['assets/images/outfit.jpg'], status: 'ongoing', ago: 30 * HOUR,
    comments: [
      { author: 'b01', vote: 'a', text: '风衣通勤显精神。' },
      { author: 'b03', vote: 'b', text: '卫衣叠穿舒服又随性。' },
      { author: 'b04', vote: 'b', text: '舒服第一，通勤别委屈自己。' },
    ],
  },
  {
    feed_id: 'f14', owner: 'b02', title: '生日礼物想要什么？',
    a: '香薰机', b: '拍立得', tags: ['生活'],
    images: ['assets/images/flowers.jpg'], status: 'ended', end_type: 'adopted', ago: 4 * DAY,
    comments: [
      { author: 'b01', vote: 'a', text: '香薰机实用，睡前助眠。' },
      { author: 'b03', vote: 'a', text: '送礼物讲究实用不闲置。' },
      { author: 'b04', vote: 'b', text: '拍立得记录瞬间太浪漫了。' },
      { author: 'b05', vote: 'a', text: '香薰机放办公室也合适。' },
    ],
    adopted_author: 'b04',
  },
  {
    feed_id: 'f15', owner: 'b02', title: '要不要报个水彩课？',
    a: '报，系统学', b: '自学，省钱', tags: ['学习'],
    status: 'ended', end_type: 'timeout', ago: 5 * DAY,
    comments: [
      { author: 'b01', vote: 'b', text: '网课先跟着学，别急着报班。' },
      { author: 'b04', vote: 'a', text: '有人带进步快，值得。' },
      { author: 'b05', vote: 'b', text: '兴趣先自学试水，别沉没成本。' },
    ],
  },
  {
    feed_id: 'f16', owner: 'b02', title: '咖啡机买胶囊还是手冲？',
    a: '胶囊，方便', b: '手冲，有仪式感', tags: ['生活'],
    images: ['assets/images/coffee.jpg'], status: 'ended', end_type: 'fill', ago: 6 * DAY,
    final_vote: 'a',
    comments: [
      { author: 'b01', vote: 'a', text: '胶囊上班族友好，一键搞定。' },
      { author: 'b03', vote: 'b', text: '手冲的香气胶囊给不了。' },
      { author: 'b05', vote: 'a', text: '时间成本也要算，胶囊省心。' },
    ],
  },

  // ===================== b03 大熊（健身教练 / 户外） =====================
  {
    feed_id: 'f17', owner: 'b03', title: '增肌期蛋白质吃不够怎么办？',
    a: '上蛋白粉', b: '靠食补', tags: ['运动', '饮食'],
    images: ['assets/images/salad.jpg'], status: 'ongoing', ago: 20 * MIN,
    comments: [
      { author: 'b01', vote: 'a', text: '蛋白粉高效，别跟胃较劲。' },
      { author: 'b04', vote: 'b', text: '食补更健康，就是贵。' },
      { author: 'b05', vote: 'a', text: '量要算清楚，粉最省事。' },
    ],
  },
  {
    feed_id: 'f18', owner: 'b03', title: '跑步还是撸铁？',
    a: '跑步', b: '撸铁', tags: ['运动'],
    images: ['assets/images/running.jpg'], status: 'ongoing', ago: 4 * HOUR,
    comments: [
      { author: 'b01', vote: 'a', text: '跑步门槛低，随时随地。' },
      { author: 'b02', vote: 'b', text: '撸铁塑形快，体态好看。' },
      { author: 'b04', vote: 'b', text: '撸完铁的酸爽会上瘾。' },
    ],
  },
  {
    feed_id: 'f19', owner: 'b03', title: '周末爬哪座山？',
    a: '近郊轻松', b: '远山挑战', tags: ['运动', '户外'],
    images: ['assets/images/mountain.jpg'], status: 'ongoing', ago: 11 * HOUR,
    comments: [
      { author: 'b01', vote: 'a', text: '近郊轻松，周末别太累。' },
      { author: 'b02', vote: 'b', text: '远山风景值回票价。' },
      { author: 'b04', vote: 'b', text: '挑战一下，拍大片。' },
      { author: 'b05', vote: 'a', text: '年纪大了，轻松点好。' },
    ],
  },
  {
    feed_id: 'f20', owner: 'b03', title: '健身新手先练哪个部位？',
    a: '胸', b: '背腿', tags: ['运动'],
    images: ['assets/images/gym.jpg'], status: 'ongoing', ago: 22 * HOUR,
    comments: [
      { author: 'b01', vote: 'b', text: '背腿是大肌肉群，练对才高效。' },
      { author: 'b02', vote: 'a', text: '新手练胸见效快，有成就感。' },
      { author: 'b05', vote: 'b', text: '别只练门面，背腿打基础。' },
    ],
  },
  {
    feed_id: 'f21', owner: 'b03', title: '跑步鞋选缓震还是竞速？',
    a: '缓震，护膝', b: '竞速，轻快', tags: ['运动'],
    images: ['assets/images/shoes.jpg'], status: 'ongoing', ago: 32 * HOUR,
    comments: [
      { author: 'b01', vote: 'a', text: '日常跑缓震优先，别伤膝盖。' },
      { author: 'b04', vote: 'b', text: '竞速鞋脚感真的轻。' },
      { author: 'b05', vote: 'a', text: '护具的钱别省。' },
    ],
  },
  {
    feed_id: 'f22', owner: 'b03', title: '要不要买辆自行车通勤？',
    a: '买，顺便锻炼', b: '不买，打车快', tags: ['运动', '生活'],
    images: ['assets/images/bike.jpg'], status: 'ended', end_type: 'adopted', ago: 4 * DAY,
    comments: [
      { author: 'b01', vote: 'a', text: '通勤顺便有氧，一举两得。' },
      { author: 'b02', vote: 'b', text: '下雨天太狼狈，想清楚。' },
      { author: 'b04', vote: 'a', text: '骑车兜风超解压。' },
      { author: 'b05', vote: 'a', text: '近的话骑，远的话别硬撑。' },
    ],
    adopted_author: 'b05',
  },
  {
    feed_id: 'f23', owner: 'b03', title: '减脂期能不能吃火锅？',
    a: '能吃，控制量', b: '别吃，破功', tags: ['饮食'],
    images: ['assets/images/hotpot.jpg'], status: 'ended', end_type: 'timeout', ago: 5 * DAY,
    comments: [
      { author: 'b01', vote: 'a', text: '涮菜涮肉不蘸酱，其实还好。' },
      { author: 'b04', vote: 'a', text: '火锅底料选清汤，没压力。' },
      { author: 'b05', vote: 'b', text: '自律的人别给自己开这个口子。' },
    ],
  },
  {
    feed_id: 'f24', owner: 'b03', title: '晨跑还是夜跑？',
    a: '晨跑', b: '夜跑', tags: ['运动'],
    status: 'ended', end_type: 'fill', ago: 6 * DAY, final_vote: 'a',
    comments: [
      { author: 'b01', vote: 'a', text: '晨跑一整天都精神。' },
      { author: 'b02', vote: 'b', text: '夜跑不晒，睡前来一段。' },
      { author: 'b04', vote: 'b', text: '晚上跑完回家洗澡睡觉最爽。' },
    ],
  },

  // ===================== b04 米粒（美食博主 / 铲屎官） =====================
  {
    feed_id: 'f25', owner: 'b04', title: '中午吃什么，纠结一上午了',
    a: '黄焖鸡米饭', b: '麻辣香锅', tags: ['生活', '美食'],
    images: ['assets/images/noodles.jpg'], status: 'ongoing', ago: 15 * MIN,
    comments: [
      { author: 'b01', vote: 'a', text: '黄焖鸡下饭，稳妥。' },
      { author: 'b02', vote: 'b', text: '香锅才是灵魂，加份方便面。' },
      { author: 'b03', vote: 'b', text: '香锅热量爆棚但是香。' },
      { author: 'b05', vote: 'a', text: '黄焖鸡配米饭，经济实惠。' },
    ],
  },
  {
    feed_id: 'f26', owner: 'b04', title: '周末约火锅还是烤肉？',
    a: '火锅', b: '烤肉', tags: ['美食'],
    images: ['assets/images/hotpot.jpg'], status: 'ongoing', ago: 6 * HOUR,
    comments: [
      { author: 'b01', vote: 'b', text: '烤肉香，火锅容易吃撑。' },
      { author: 'b02', vote: 'a', text: '火锅氛围感拉满。' },
      { author: 'b03', vote: 'b', text: '烤肉蛋白质直接拉满。' },
      { author: 'b05', vote: 'a', text: '人多就火锅，热闹。' },
    ],
  },
  {
    feed_id: 'f27', owner: 'b04', title: '减肥期想吃甜品怎么办？',
    a: '吃，快乐最重要', b: '忍，坚持住', tags: ['生活'],
    images: ['assets/images/cake.jpg'], status: 'ongoing', ago: 14 * HOUR,
    comments: [
      { author: 'b01', vote: 'b', text: '坚持住，别功亏一篑。' },
      { author: 'b02', vote: 'a', text: '偶尔吃一次没事，别苦了自己。' },
      { author: 'b03', vote: 'b', text: '自律才有自由。' },
    ],
  },
  {
    feed_id: 'f28', owner: 'b04', title: '新开的拉面店要不要去试？',
    a: '去，冲', b: '排队不值', tags: ['美食'],
    images: ['assets/images/noodles.jpg'], status: 'ongoing', ago: 24 * HOUR,
    comments: [
      { author: 'b01', vote: 'b', text: '排队超过半小时就撤。' },
      { author: 'b02', vote: 'a', text: '新店开业一般有优惠，冲。' },
      { author: 'b03', vote: 'a', text: '好吃的话排队也值。' },
    ],
  },
  {
    feed_id: 'f29', owner: 'b04', title: '我家猫又胖了，要不要控制饮食？',
    a: '控制，为它健康', b: '随它开心', tags: ['生活', '宠物'],
    images: ['assets/images/cat.jpg'], status: 'ongoing', ago: 34 * HOUR,
    comments: [
      { author: 'b01', vote: 'a', text: '猫胖了对关节不好，得控。' },
      { author: 'b02', vote: 'a', text: '健康第一，猫咪也要自律。' },
      { author: 'b03', vote: 'b', text: '猫生短暂，让它快乐。' },
      { author: 'b05', vote: 'a', text: '科学喂养，别心软。' },
    ],
  },
  {
    feed_id: 'f30', owner: 'b04', title: '生日蛋糕选哪个口味？',
    a: '巧克力', b: '抹茶', tags: ['美食'],
    images: ['assets/images/cake.jpg'], status: 'ended', end_type: 'adopted', ago: 4 * DAY,
    comments: [
      { author: 'b01', vote: 'a', text: '巧克力经典不踩雷。' },
      { author: 'b02', vote: 'b', text: '抹茶清爽不腻，颜值也高。' },
      { author: 'b03', vote: 'a', text: '巧克力热量高但快乐。' },
      { author: 'b05', vote: 'b', text: '抹茶更适合拍照发朋友圈。' },
    ],
    adopted_author: 'b02',
  },
  {
    feed_id: 'f31', owner: 'b04', title: '轻食沙拉真能减肥吗？',
    a: '能', b: '不能，营销', tags: ['饮食'],
    images: ['assets/images/salad.jpg'], status: 'ended', end_type: 'timeout', ago: 5 * DAY,
    comments: [
      { author: 'b01', vote: 'b', text: '沙拉酱才是热量炸弹。' },
      { author: 'b03', vote: 'a', text: '控制总热量就能瘦，沙拉只是形式。' },
      { author: 'b05', vote: 'b', text: '别指望吃沙拉瘦，得算总量。' },
    ],
  },
  {
    feed_id: 'f32', owner: 'b04', title: '早餐吃面包还是粥？',
    a: '面包', b: '粥', tags: ['生活'],
    status: 'ended', end_type: 'fill', ago: 6 * DAY, final_vote: 'b',
    comments: [
      { author: 'b01', vote: 'a', text: '面包快，出门顺手。' },
      { author: 'b02', vote: 'b', text: '粥养胃，慢悠悠吃舒服。' },
      { author: 'b03', vote: 'b', text: '早餐粥配咸菜，人间值得。' },
    ],
  },

  // ===================== b05 老徐（创业者 / 务实派） =====================
  {
    feed_id: 'f33', owner: 'b05', title: '裸辞创业还是继续苟着？',
    a: '创业，冲一把', b: '苟着，先稳', tags: ['职场'],
    images: ['assets/images/office.jpg'], status: 'ongoing', ago: 40 * MIN,
    comments: [
      { author: 'b01', vote: 'b', text: '先存粮草，别裸辞。' },
      { author: 'b02', vote: 'a', text: '年轻就是本钱，试错成本低。' },
      { author: 'b03', vote: 'a', text: '干就完了，别想太多。' },
      { author: 'b04', vote: 'b', text: '外面风雨大，苟住。' },
    ],
  },
  {
    feed_id: 'f34', owner: 'b05', title: '公司要不要扩招？',
    a: '扩，抢市场', b: '先稳，现金流', tags: ['职场'],
    images: ['assets/images/office.jpg'], status: 'ongoing', ago: 8 * HOUR,
    comments: [
      { author: 'b01', vote: 'b', text: '现金流为王，别盲目扩张。' },
      { author: 'b02', vote: 'b', text: '小步快跑，先验证模式。' },
      { author: 'b03', vote: 'a', text: '该冲的时候别怂。' },
    ],
  },
  {
    feed_id: 'f35', owner: 'b05', title: '大城市打拼还是回老家？',
    a: '大城市', b: '回老家', tags: ['生活', '职场'],
    images: ['assets/images/citynight.jpg'], status: 'ongoing', ago: 16 * HOUR,
    comments: [
      { author: 'b01', vote: 'a', text: '机会多，趁年轻多积累。' },
      { author: 'b02', vote: 'a', text: '大城市眼界和资源都不一样。' },
      { author: 'b03', vote: 'b', text: '老家舒服，节奏慢。' },
      { author: 'b04', vote: 'b', text: '离家近才有生活。' },
    ],
  },
  {
    feed_id: 'f36', owner: 'b05', title: '手里的闲钱买基金还是定存？',
    a: '基金', b: '定存', tags: ['生活'],
    status: 'ongoing', ago: 28 * HOUR,
    comments: [
      { author: 'b01', vote: 'a', text: '定投指数，长期看跑赢定存。' },
      { author: 'b02', vote: 'b', text: '求稳就定存，别赌。' },
      { author: 'b03', vote: 'b', text: '不懂就别碰，稳妥第一。' },
      { author: 'b04', vote: 'none', text: '我不懂这个，跟着感觉走。' },
    ],
  },
  {
    feed_id: 'f37', owner: 'b05', title: '要不要请个健身教练？',
    a: '请，专业指导', b: '自己练，省钱', tags: ['运动'],
    images: ['assets/images/gym.jpg'], status: 'ongoing', ago: 36 * HOUR,
    comments: [
      { author: 'b01', vote: 'b', text: '先自己练，网上教程多。' },
      { author: 'b03', vote: 'a', text: '请教练少走弯路，动作别练错。' },
      { author: 'b04', vote: 'a', text: '有人监督真的不一样。' },
    ],
  },
  {
    feed_id: 'f38', owner: 'b05', title: '35 岁危机怎么破？',
    a: '转管理', b: '深耕技术', tags: ['职场'],
    status: 'ended', end_type: 'adopted', ago: 5 * DAY,
    comments: [
      { author: 'b01', vote: 'b', text: '深耕技术做到不可替代，比空管理稳。' },
      { author: 'b02', vote: 'a', text: '管理天花板高，但看性格。' },
      { author: 'b03', vote: 'a', text: '转管理也要带得了团队。' },
      { author: 'b04', vote: 'b', text: '有一技之长永远饿不死。' },
    ],
    adopted_author: 'b01',
  },
  {
    feed_id: 'f39', owner: 'b05', title: '周末要不要加班？',
    a: '加，赶进度', b: '不加，生活', tags: ['职场'],
    status: 'ended', end_type: 'timeout', ago: 6 * DAY,
    comments: [
      { author: 'b01', vote: 'b', text: '加班效率低，回家充电。' },
      { author: 'b02', vote: 'b', text: '生活和工作要平衡。' },
      { author: 'b03', vote: 'a', text: '该赶进度的时候得拼。' },
    ],
  },
  {
    feed_id: 'f40', owner: 'b05', title: '想学摄影记录生活，值不值？',
    a: '学，有意义', b: '算了，坚持不了', tags: ['生活'],
    images: ['assets/images/camera.jpg'], status: 'ended', end_type: 'fill', ago: 7 * DAY,
    final_vote: 'a',
    comments: [
      { author: 'b01', vote: 'a', text: '记录生活，回头看都是回忆。' },
      { author: 'b02', vote: 'a', text: '摄影是种生活方式，值得。' },
      { author: 'b04', vote: 'b', text: '买来大概率吃灰，三思。' },
    ],
  },
];

/* ---------- 机器人已收集勋章（count 达到 light_threshold 即点亮） ---------- */
const ROBOT_MEDALS: Record<string, { medal_id: string; count: number }[]> = {
  b01: [{ medal_id: 'm1', count: 4 }, { medal_id: 'm2', count: 3 }, { medal_id: 'm4', count: 3 }, { medal_id: 'm7', count: 1 }, { medal_id: 'm3', count: 2 }],
  b02: [{ medal_id: 'm1', count: 3 }, { medal_id: 'm2', count: 4 }, { medal_id: 'm5', count: 2 }, { medal_id: 'm8', count: 1 }, { medal_id: 'm6', count: 1 }],
  b03: [{ medal_id: 'm3', count: 4 }, { medal_id: 'm6', count: 2 }, { medal_id: 'm2', count: 2 }, { medal_id: 'm4', count: 1 }, { medal_id: 'm1', count: 2 }],
  b04: [{ medal_id: 'm2', count: 5 }, { medal_id: 'm7', count: 1 }, { medal_id: 'm8', count: 1 }, { medal_id: 'm3', count: 3 }, { medal_id: 'm1', count: 1 }],
  b05: [{ medal_id: 'm4', count: 2 }, { medal_id: 'm5', count: 2 }, { medal_id: 'm1', count: 3 }, { medal_id: 'm7', count: 1 }, { medal_id: 'm2', count: 1 }],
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
     VALUES (@feed_id, @owner_id, @title, @option_a, @option_b, @images, @tags, @status, @end_type, @vote_a, @vote_b, @vote_none, @vote_count, @reason_count, @created_at, @expire_at, @ended_at, @final_vote)`,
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
  for (const b of ROBOTS) {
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
        : card.end_type === 'fill'
          ? card.final_vote ?? null
          : null;

    insertFeed.run({
      feed_id: card.feed_id,
      owner_id: card.owner,
      title: card.title,
      option_a: card.a,
      option_b: card.b,
      images: card.images && card.images.length ? JSON.stringify(card.images) : null,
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

  // user_medal（机器人预置收集）
  const insertUserMedal = database.prepare(
    'INSERT INTO user_medal (user_id, medal_id, count, first_obtained_at) VALUES (?, ?, ?, ?)',
  );
  for (const [uid, list] of Object.entries(ROBOT_MEDALS)) {
    for (const item of list) {
      insertUserMedal.run(uid, item.medal_id, item.count, now - 10 * DAY);
    }
  }

  const accountCount = database.prepare('SELECT COUNT(*) AS n FROM account').get() as { n: number };
  const botCount = database.prepare('SELECT COUNT(*) AS n FROM account WHERE is_bot = 1').get() as { n: number };
  const feedCount = database.prepare('SELECT COUNT(*) AS n FROM feed').get() as { n: number };
  const commentCount = database.prepare('SELECT COUNT(*) AS n FROM comment').get() as { n: number };
  const medalCount = database.prepare('SELECT COUNT(*) AS n FROM user_medal').get() as { n: number };
  const withImage = database.prepare('SELECT COUNT(*) AS n FROM feed WHERE images IS NOT NULL').get() as { n: number };
  console.log(
    `种子数据完成：账号 ${accountCount.n}（真人 5 + 机器人 ${botCount.n}）、卡片 ${feedCount.n}（含图 ${withImage.n}）、评论 ${commentCount.n}、勋章持有 ${medalCount.n} 条`,
  );
}

run();
