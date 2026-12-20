/* ============================================================
   愿望清单 · 本地数据层（Demo 用，不落库）
   - 5 个测试账号（PRD 2.1-A）：领取即登录，本地缓存
   - 我的卡片：预置 1 张（可演示主人态采纳）+ P3 新发布 / 编辑 / 删除
   - Flash 消息：跨页 Toast
   ============================================================ */

(function () {
  'use strict';

  var KEY_ACCOUNT = 'wishlist.account';
  var KEY_CARDS = 'wishlist.myCards';
  var KEY_SEEDED = 'wishlist.seeded';
  var KEY_FLASH = 'wishlist.flash';

  var memory = {};
  var WINDOW_NAME_KEY = '__wishlist_store__';

  /* window.name 作为跨页兜底（同一标签页内有效；避免个别环境 file:// 本地存储隔离） */
  function readNameStore() {
    try {
      var parsed = JSON.parse(window.name || '{}');
      return parsed && parsed[WINDOW_NAME_KEY] ? parsed[WINDOW_NAME_KEY] : {};
    } catch (error) {
      return {};
    }
  }

  function writeNameStore(store) {
    try {
      var parsed = {};
      try { parsed = JSON.parse(window.name || '{}') || {}; } catch (error) { parsed = {}; }
      parsed[WINDOW_NAME_KEY] = store;
      window.name = JSON.stringify(parsed);
    } catch (error) {
      /* ignore */
    }
  }

  function readRaw(key) {
    var value = null;
    try {
      value = window.localStorage.getItem(key);
    } catch (error) {
      value = null;
    }
    if (value !== null && value !== undefined) return value;

    var nameStore = readNameStore();
    if (Object.prototype.hasOwnProperty.call(nameStore, key)) return nameStore[key];
    return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null;
  }

  function writeRaw(key, value) {
    memory[key] = value;
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* 本地存储不可用时退化为内存 + window.name */
    }
    var nameStore = readNameStore();
    nameStore[key] = value;
    writeNameStore(nameStore);
  }

  function removeRaw(key) {
    delete memory[key];
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      /* ignore */
    }
    var nameStore = readNameStore();
    delete nameStore[key];
    writeNameStore(nameStore);
  }

  function readJSON(key, fallback) {
    var raw = readRaw(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    writeRaw(key, JSON.stringify(value));
  }

  /* ---------- 测试账号（PRD 2.1：5 个，随机领取 1 个） ---------- */

  var ACCOUNTS = [
    { id: 'u01', name: '小北', initial: '小', color: 4 },
    { id: 'u02', name: '阿柚', initial: '阿', color: 1 },
    { id: 'u03', name: '山雀', initial: '山', color: 7 },
    { id: 'u04', name: '晚风', initial: '晚', color: 6 },
    { id: 'u05', name: '冬至', initial: '冬', color: 3 }
  ];

  function getAccount() {
    var account = readJSON(KEY_ACCOUNT, null);
    if (!account || !account.id || !account.name) return null;
    return account;
  }

  function claimAccount() {
    var existing = getAccount();
    if (existing) return existing;
    var picked = ACCOUNTS[Math.floor(Math.random() * ACCOUNTS.length)];
    var account = { id: picked.id, name: picked.name, initial: picked.initial, color: picked.color };
    writeJSON(KEY_ACCOUNT, account);
    return account;
  }

  /* ---------- 我的卡片（预置 1 张 + P3 新发布） ---------- */

  function seedCard() {
    return {
      id: '7',
      title: '换工作城市：去杭州，还是留在成都？',
      a: '去杭州，机会更多',
      b: '留在成都，生活舒服',
      tags: ['职场', '生活'],
      images: [],
      time: '8 分钟前',
      status: 'ongoing',
      votes: { a: 18, b: 12, none: 3 },
      comments: [
        {
          id: 'c71', name: '丁一', initial: '丁', color: 5, vote: 'b',
          text: '成都的生活成本低，先把日子过舒服，机会可以慢慢找。', time: '1 分钟前'
        },
        {
          id: 'c72', name: '阿栗', initial: '阿', color: 1, vote: 'a',
          text: '杭州的行业密度高，前三年履历涨得快。', time: '3 分钟前'
        },
        {
          id: 'c73', name: '老周', initial: '老', color: 8, vote: 'none',
          text: '先拿到两边的 offer 再比，没 offer 都是空想。', time: '5 分钟前'
        }
      ]
    };
  }

  function getMyCards() {
    var cards = readJSON(KEY_CARDS, null);
    if (cards && Array.isArray(cards)) return cards;

    var account = getAccount();
    var seeded = readJSON(KEY_SEEDED, false);
    cards = [];
    if (account && !seeded) {
      cards = [seedCard()];
      writeJSON(KEY_SEEDED, true);
    }
    writeJSON(KEY_CARDS, cards);
    return cards;
  }

  function saveMyCards(cards) {
    writeJSON(KEY_CARDS, cards);
  }

  function getCard(id) {
    var cards = getMyCards();
    for (var i = 0; i < cards.length; i += 1) {
      if (String(cards[i].id) === String(id)) return cards[i];
    }
    return null;
  }

  function addCard(data) {
    var cards = getMyCards();
    var card = {
      id: 'u' + Date.now(),
      title: data.title || '',
      a: data.a || '',
      b: data.b || '',
      tags: data.tags || [],
      images: data.images || [],
      time: '刚刚',
      status: 'ongoing',
      votes: { a: 0, b: 0, none: 0 },
      comments: []
    };
    cards.unshift(card);
    saveMyCards(cards);
    return card;
  }

  function updateCard(id, patch) {
    var cards = getMyCards();
    var found = null;
    for (var i = 0; i < cards.length; i += 1) {
      if (String(cards[i].id) === String(id)) {
        var target = cards[i];
        Object.keys(patch || {}).forEach(function (key) {
          target[key] = patch[key];
        });
        found = target;
        break;
      }
    }
    if (found) saveMyCards(cards);
    return found;
  }

  function deleteCard(id) {
    var cards = getMyCards();
    var next = cards.filter(function (card) { return String(card.id) !== String(id); });
    saveMyCards(next);
    return next.length !== cards.length;
  }

  /* ---------- Flash 消息（跨页 Toast） ---------- */

  function setFlash(message) {
    writeRaw(KEY_FLASH, message);
  }

  function takeFlash() {
    var message = readRaw(KEY_FLASH);
    if (message) removeRaw(KEY_FLASH);
    return message || null;
  }

  window.WishlistStore = {
    ACCOUNTS: ACCOUNTS,
    getAccount: getAccount,
    claimAccount: claimAccount,
    getMyCards: getMyCards,
    getCard: getCard,
    addCard: addCard,
    updateCard: updateCard,
    deleteCard: deleteCard,
    setFlash: setFlash,
    takeFlash: takeFlash
  };
})();
