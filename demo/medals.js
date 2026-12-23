/* ============================================================
   愿望清单 · 勋章图案库（Demo 用，02 v3.4 · 卡通徽章形态）
   - 参考图风格：马卡龙柔和色 + 圆润几何形 + 简单黑五官（扁平卡通风）
   - 每枚勋章：medal_id + 名称 + 稀有度 + drop_rate + light_threshold
   - 已点亮 = 彩色 + 黑五官；未点亮 = 灰色剪影（空槽）
   ============================================================ */

(function () {
  'use strict';

  /* ---------- 马卡龙配色（参考图提取） ---------- */
  var PALETTE = {
    lime:    '#C9E66B',  // 荧光绿（landing designer）
    orange:  '#F6B17E',  // 浅橙（content reviewer）
    sky:     '#8FD0E8',  // 淡青蓝（marketing bot）
    purple:  '#C4A6E0',  // 紫（seo bot）
    lemon:   '#F4E29A',  // 淡黄（research assistant）
    mint:    '#8FE0C4',  // 浅青（security agent）
    pink:    '#F3A8C2',  // 粉（补充）
    peach:   '#F8C89A'   // 蜜桃（补充）
  };

  /* 黑色五官：眼睛 + 嘴，画在形状内部 */
  function eyes(cx1, cx2, cy, rx, ry, blink) {
    /* blink: 眯眼（弧线） */
    if (blink) {
      return '' +
        '<path d="M' + (cx1 - rx) + ' ' + cy + ' Q ' + cx1 + ' ' + (cy - ry * 2) + ' ' + (cx1 + rx) + ' ' + cy + '" stroke="#1F2521" stroke-width="3" stroke-linecap="round" fill="none"/>' +
        '<path d="M' + (cx2 - rx) + ' ' + cy + ' Q ' + cx2 + ' ' + (cy - ry * 2) + ' ' + (cx2 + rx) + ' ' + cy + '" stroke="#1F2521" stroke-width="3" stroke-linecap="round" fill="none"/>';
    }
    return '' +
      '<ellipse cx="' + cx1 + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#1F2521"/>' +
      '<ellipse cx="' + cx2 + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#1F2521"/>';
  }

  function smile(cx, cy, r, wide) {
    /* wide=true 微笑嘴；否则小嘴 */
    if (wide) {
      return '<path d="M' + (cx - r) + ' ' + cy + ' Q ' + cx + ' ' + (cy + r * 1.1) + ' ' + (cx + r) + ' ' + cy + '" stroke="#1F2521" stroke-width="3" stroke-linecap="round" fill="none"/>';
    }
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.5) + '" fill="#1F2521"/>';
  }

  /* ---------- 勋章图案（每枚返回 128×128 viewBox 的内层 SVG 内容） ---------- */

  var MEDALS = [
    {
      id: 'm1', name: '设计师', rarity: 'common', drop_rate: 40, light_threshold: 3, color: PALETTE.lime, shape: 'shield',
      art: function () {
        return '<path d="M64 14 L108 30 V64 C108 90 90 106 64 114 C38 106 20 90 20 64 V30 Z" fill="' + this.color + '"/>' +
          eyes(50, 78, 58, 6, 9, false) + smile(64, 82, 7, false);
      }
    },
    {
      id: 'm2', name: '审阅官', rarity: 'common', drop_rate: 38, light_threshold: 3, color: PALETTE.orange, shape: 'square',
      art: function () {
        return '<rect x="20" y="20" width="88" height="88" rx="26" fill="' + this.color + '"/>' +
          eyes(50, 78, 56, 6, 9, false) + smile(64, 82, 7, false);
      }
    },
    {
      id: 'm3', name: '星推官', rarity: 'common', drop_rate: 30, light_threshold: 4, color: PALETTE.sky, shape: 'star',
      art: function () {
        return '<path d="M64 16 L74 52 L110 52 L81 74 L92 110 L64 88 L36 110 L47 74 L18 52 L54 52 Z" fill="' + this.color + '"/>' +
          eyes(54, 74, 58, 5, 8, false) + smile(64, 76, 6, true);
      }
    },
    {
      id: 'm4', name: '洞察者', rarity: 'rare', drop_rate: 14, light_threshold: 2, color: PALETTE.purple, shape: 'flower',
      art: function () {
        var petals = '';
        for (var i = 0; i < 6; i += 1) {
          var a = i * 60 * Math.PI / 180;
          var px = 64 + 34 * Math.cos(a);
          var py = 64 + 34 * Math.sin(a);
          petals += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="20" fill="' + this.color + '"/>';
        }
        return petals + '<circle cx="64" cy="64" r="22" fill="' + this.color + '"/>' +
          eyes(56, 74, 58, 5, 8, false) + smile(65, 74, 5, false);
      }
    },
    {
      id: 'm5', name: '研究员', rarity: 'rare', drop_rate: 12, light_threshold: 2, color: PALETTE.lemon, shape: 'circle',
      art: function () {
        return '<circle cx="64" cy="64" r="50" fill="' + this.color + '"/>' +
          eyes(50, 78, 54, 6, 8, false) +
          '<path d="M46 80 Q64 70 82 80" stroke="#1F2521" stroke-width="3" stroke-linecap="round" fill="none"/>' +
          '<path d="M52 96 Q64 90 76 96" stroke="#1F2521" stroke-width="3" stroke-linecap="round" fill="none"/>';
      }
    },
    {
      id: 'm6', name: '守护使', rarity: 'rare', drop_rate: 10, light_threshold: 2, color: PALETTE.mint, shape: 'shield',
      art: function () {
        return '<path d="M64 16 L106 30 V62 C106 88 90 104 64 112 C38 104 22 88 22 62 V30 Z" fill="' + this.color + '"/>' +
          eyes(52, 76, 60, 6, 8, true) + smile(64, 82, 7, false);
      }
    },
    {
      id: 'm7', name: '甜心糖', rarity: 'epic', drop_rate: 6, light_threshold: 1, color: PALETTE.pink, shape: 'heart',
      art: function () {
        return '<path d="M64 106 C24 74 20 38 48 30 C60 27 64 34 64 42 C64 34 68 27 80 30 C108 38 104 74 64 106 Z" fill="' + this.color + '"/>' +
          eyes(52, 76, 48, 5, 8, false) + smile(64, 60, 6, true);
      }
    },
    {
      id: 'm8', name: '蜜桃派', rarity: 'epic', drop_rate: 4, light_threshold: 1, color: PALETTE.peach, shape: 'circle',
      art: function () {
        return '<circle cx="64" cy="64" r="48" fill="' + this.color + '"/>' +
          '<path d="M48 28 Q64 14 80 28" stroke="#1F2521" stroke-width="4" stroke-linecap="round" fill="none"/>' +
          eyes(50, 76, 60, 5, 8, false) + smile(64, 80, 6, true);
      }
    }
  ];

  /* 稀有度 → 中文标签（展示用，PRD rarity 为展示非概率） */
  var RARITY_LABEL = { common: '常见', rare: '稀有', epic: '史诗' };

  /* ---------- 生成单枚勋章 SVG（完整 <svg>，可内联） ---------- */

  /* size 为渲染边长 px；lit=false 渲染灰色剪影 */
  function medalSVG(medal, size, lit) {
    size = size || 48;
    var fill = lit ? medal.color : '#ECEBE7';
    var feature = lit ? '#1F2521' : '#6B726C';
    var inner = medal.art();
    /* 五官统一用 #1F2521；替换顺序：先把五官黑换成哨兵，再换形状色（全局），最后哨兵还原为 feature */
    inner = inner.replace(/#1F2521/g, '__FEATURE__');
    inner = inner.split(medal.color).join(fill);
    inner = inner.replace(/__FEATURE__/g, feature);
    return '<svg class="medal' + (lit ? ' is-lit' : ' is-unlit') + '" width="' + size + '" height="' + size + '" viewBox="0 0 128 128" role="img" aria-label="' + medal.name + '">' + inner + '</svg>';
  }

  /* 返回全部勋章定义 */
  function allMedals() {
    return MEDALS;
  }

  /* 按 id 取勋章 */
  function getMedal(id) {
    for (var i = 0; i < MEDALS.length; i += 1) {
      if (MEDALS[i].id === id) return MEDALS[i];
    }
    return null;
  }

  /* 按账号名哈希稳定生成「已点亮勋章集」（P2 评论区 M-06 与 P5 他人主页共用，保证一致） */
  function nameHash(str) {
    var h = 0;
    for (var i = 0; i < str.length; i += 1) {
      h = (h * 31 + str.charCodeAt(i)) >>> 0;
    }
    return h;
  }

  /* 返回该名字已点亮的勋章数组（确定性，同一个人每次一致） */
  function litMedalsFor(name) {
    var h = nameHash(name);
    var result = [];
    MEDALS.forEach(function (medal, idx) {
      var bit = (h >> (idx % 16)) & 1;
      if (bit) result.push(medal);
    });
    return result;
  }

  /* 稀有度 → 对应 token（02 3.5：铜 / 银 / 金） */
  function rarityColor(rarity) {
    if (rarity === 'rare') return 'var(--color-rarity-rare)';
    if (rarity === 'epic') return 'var(--color-rarity-legend)';
    return 'var(--color-rarity-common)';
  }

  /* 卡通盲盒（02 v3.7）：马卡龙填充 + 黑五官，与勋章同风格；variant='pink' 为待拆 */
  function boxSVG(size, variant) {
    size = size || 24;
    var pink = variant === 'pink';
    var body = pink ? PALETTE.pink : PALETTE.mint;
    var lid = pink ? '#E58AAE' : '#63C6A5';
    var ribbon = PALETTE.lemon;
    var ribbonDark = '#E4CD6B';
    var inner =
      '<rect x="26" y="52" width="76" height="54" rx="18" fill="' + body + '"/>' +
      '<rect x="20" y="34" width="88" height="24" rx="12" fill="' + lid + '"/>' +
      '<rect x="56" y="34" width="16" height="72" rx="6" fill="' + ribbon + '"/>' +
      '<path d="M64 36 C 46 24 30 30 39 40 C 45 46 57 44 64 36 Z" fill="' + ribbon + '"/>' +
      '<path d="M64 36 C 82 24 98 30 89 40 C 83 46 71 44 64 36 Z" fill="' + ribbon + '"/>' +
      '<circle cx="64" cy="38" r="6" fill="' + ribbonDark + '"/>' +
      eyes(52, 76, 74, 6, 8, false) + smile(64, 90, 7, true);
    return '<svg class="blindbox" width="' + size + '" height="' + size + '" viewBox="0 0 128 128" role="img" aria-label="盲盒">' + inner + '</svg>';
  }

  window.WishlistMedals = {
    MEDALS: MEDALS,
    RARITY_LABEL: RARITY_LABEL,
    medalSVG: medalSVG,
    getMedal: getMedal,
    allMedals: allMedals,
    nameHash: nameHash,
    litMedalsFor: litMedalsFor,
    rarityColor: rarityColor,
    boxSVG: boxSVG
  };
})();
