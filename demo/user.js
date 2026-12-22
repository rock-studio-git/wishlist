(function () {
  'use strict';

  /* ============================================================
     P5 他人主页（客人态，v3.2，02 12.11）
     - 入口：P2 客人态卡片头部的作者头像 / 姓名
     - 展示：头像 + 注册名 / TA 的勋章墙（占位图）/ TA 发布的卡片
     - 无国籍、无 TabBar、无 FAB
     ============================================================ */

  var store = window.WishlistStore;
  var CARDS = window.WISHLIST_CARDS || {};
  var MEDALS = (window.WishlistMedals && window.WishlistMedals.MEDALS) || [];
  var $ = function (sel) { return document.querySelector(sel); };
  var params = new URLSearchParams(window.location.search);

  var name = (params.get('name') || '').trim() || '阿栗';
  var initial = (params.get('initial') || '').trim();
  var color = Number(params.get('color')) || 1;

  var account = store ? store.getAccount() : null;
  if (account && account.name === name) {
    window.location.replace('me.html');
    return;
  }

  /* 按作者筛卡片（cards.js 的 6 张样本卡） */
  var allCards = Object.keys(CARDS).map(function (id) {
    var item = CARDS[id];
    return {
      id: id,
      author: item.author,
      initial: item.initial,
      color: item.color,
      time: item.time,
      status: item.status,
      title: item.title,
      votes: item.votes,
      comments: item.comments || []
    };
  });

  var taCards = allCards.filter(function (card) { return card.author === name; });

  if (!initial) {
    initial = taCards.length ? taCards[0].initial : name.charAt(0).toUpperCase();
  }
  if (!params.get('color') && taCards.length) {
    color = taCards[0].color;
  }

  var toast = $('#toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toast || !message) return;
    toast.textContent = message;
    toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-show'); }, 1800);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  /* ---------- 身份卡 ---------- */

  var avatarEl = $('#userAvatar');
  var nameEl = $('#userName');
  avatarEl.style.background = 'var(--color-avatar-' + color + ')';
  avatarEl.textContent = initial;
  nameEl.textContent = name;

  /* ---------- TA 的勋章墙（客人态：仅展示已点亮） ---------- */

  /* 对方已点亮勋章集：复用 medals.js 的 litMedalsFor（与 P2 评论区 M-06 一致，确定性） */
  function renderMedalWall() {
    var wallEl = $('#medalWall');
    if (!wallEl || !MEDALS.length) return;

    var litList = (window.WishlistMedals && window.WishlistMedals.litMedalsFor)
      ? window.WishlistMedals.litMedalsFor(name)
      : [];

    if (!litList.length) {
      wallEl.innerHTML = '<p class="medal-wall__empty">TA 还没有点亮任何勋章</p>';
      return;
    }

    wallEl.innerHTML = litList.map(function (medal) {
      return '' +
        '<div class="medal-cell is-lit" role="button" tabindex="0" data-medal="' + medal.id + '" aria-label="查看勋章 ' + medal.name + ' 详情">' +
          window.WishlistMedals.medalSVG(medal, 72, true) +
          '<span class="medal-cell__name">' + esc(medal.name) + '</span>' +
        '</div>';
    }).join('');
  }

  renderMedalWall();

  /* ---------- P7 勋章详情弹层（02 12.14，客人态：仅已点亮，无持有数量） ---------- */

  function openMedalDetail(medal) {
    if (!medal) return;
    $('#medalDialogArt').innerHTML = window.WishlistMedals.medalSVG(medal, 96, true);
    $('#medalDialogName').textContent = medal.name;
    var rarityEl = $('#medalDialogRarity');
    rarityEl.textContent = '稀有度 · ' + (window.WishlistMedals.RARITY_LABEL[medal.rarity] || medal.rarity);
    rarityEl.style.color = window.WishlistMedals.rarityColor(medal.rarity);
    $('#medalDialogStatus').textContent = '已点亮 · TA 已收集达标';
    $('#medalDialog').hidden = false;
  }

  function closeMedalDetail() {
    $('#medalDialog').hidden = true;
  }

  var medalWallEl = $('#medalWall');
  medalWallEl.addEventListener('click', function (event) {
    var cell = event.target.closest ? event.target.closest('.medal-cell') : null;
    if (!cell) return;
    openMedalDetail(window.WishlistMedals.getMedal(cell.getAttribute('data-medal')));
  });
  medalWallEl.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var cell = event.target.closest ? event.target.closest('.medal-cell') : null;
    if (!cell) return;
    event.preventDefault();
    openMedalDetail(window.WishlistMedals.getMedal(cell.getAttribute('data-medal')));
  });

  $('#medalClose').addEventListener('click', closeMedalDetail);
  document.querySelectorAll('[data-medal-close]').forEach(function (el) {
    el.addEventListener('click', closeMedalDetail);
  });

  /* ---------- TA 的卡片 ---------- */

  $('#userPostCount').textContent = taCards.length;

  function totalVotes(card) {
    var v = card.votes || {};
    return (v.a || 0) + (v.b || 0) + (v.none || 0);
  }

  var arrow = '<svg class="mini-item__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>';

  var postsEl = $('#userPosts');
  if (!taCards.length) {
    postsEl.innerHTML = '<div class="mini-empty"><p class="mini-empty__text">TA 还没有发布卡片</p></div>';
  } else {
    postsEl.innerHTML = '<div class="mini-list">' + taCards.map(function (card) {
      var ended = card.status === 'ended';
      var meta = totalVotes(card) + ' 人参与 · ' + card.comments.length + ' 条评论 · ' + card.time;
      return '' +
        '<button class="mini-item" type="button" data-id="' + esc(card.id) + '">' +
          '<span class="mini-item__main">' +
            '<span class="mini-item__title">' + esc(card.title) + '</span>' +
            '<span class="mini-item__meta">' + esc(meta) + '</span>' +
          '</span>' +
          '<span class="badge ' + (ended ? 'badge--ended' : 'badge--ongoing') + '">' + (ended ? '已结束' : '进行中') + '</span>' +
          arrow +
        '</button>';
    }).join('') + '</div>';
  }

  postsEl.addEventListener('click', function (event) {
    var item = event.target.closest ? event.target.closest('.mini-item') : null;
    if (item) {
      window.location.href = 'detail.html?id=' + encodeURIComponent(item.getAttribute('data-id'));
    }
  });

  /* ---------- 返回 / 胶囊 ---------- */

  $('#backBtn').addEventListener('click', function () {
    if (document.referrer) {
      window.history.back();
    } else {
      window.location.href = 'index.html';
    }
  });

  document.querySelectorAll('[data-toast]').forEach(function (el) {
    el.addEventListener('click', function () { showToast(el.dataset.toast); });
  });
})();
