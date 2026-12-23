(function () {
  'use strict';

  /* ============================================================
     P5 他人主页（客人态，v3.2 → 第 10 步接真实接口）
     - 入口：P2 客人态卡片头部的作者头像 / 姓名 → user.html?id=user_id
     - 展示：头像 + 注册名 / TA 的勋章墙（仅已点亮）/ TA 发布的卡片
     ============================================================ */

  var api = window.WishlistApi;
  var $ = function (sel) { return document.querySelector(sel); };
  var params = new URLSearchParams(window.location.search);

  var userId = (params.get('id') || '').trim();

  var account = api.getAccount();
  if (account && userId && account.user_id === userId) {
    window.location.replace('me.html');
    return;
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

  function renderIdentity(user) {
    avatarEl.style.background = 'var(--color-avatar-' + user.color + ')';
    avatarEl.textContent = user.initial;
    nameEl.textContent = user.name;
  }

  /* ---------- TA 的勋章墙（客人态：仅展示已点亮） ---------- */

  function renderMedalWall(litMedals) {
    var wallEl = $('#medalWall');
    if (!wallEl) return;

    if (!litMedals.length) {
      wallEl.innerHTML = '<p class="medal-wall__empty">TA 还没有点亮任何勋章</p>';
      return;
    }

    wallEl.innerHTML = litMedals.map(function (item) {
      var medal = window.WishlistMedals.getMedal(item.medal_id);
      if (!medal) return '';
      return '' +
        '<div class="medal-cell is-lit" role="button" tabindex="0" data-medal="' + medal.id + '" aria-label="查看勋章 ' + medal.name + ' 详情">' +
          window.WishlistMedals.medalSVG(medal, 72, true) +
          '<span class="medal-cell__name">' + esc(medal.name) + '</span>' +
        '</div>';
    }).join('');
  }

  /* ---------- P7 勋章详情弹层（客人态：仅已点亮，无持有数量） ---------- */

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

  var arrow = '<svg class="mini-item__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>';

  function renderPosts(cards) {
    var postsEl = $('#userPosts');
    var postCountEl = $('#userPostCount');
    if (postCountEl) postCountEl.textContent = cards.length;

    if (!postsEl) return;
    if (!cards.length) {
      postsEl.innerHTML = '<div class="mini-empty"><p class="mini-empty__text">TA 还没有发布卡片</p></div>';
      return;
    }

    postsEl.innerHTML = '<div class="mini-list">' + cards.map(function (card) {
      var ended = card.status === 'ended';
      var title = card.title || '（未填标题）';
      var meta = (card.vote_count || 0) + ' 人参与 · ' + (card.reason_count || 0) + ' 条评论 · ' + (card.time || '');
      return '' +
        '<button class="mini-item" type="button" data-id="' + esc(card.id) + '">' +
          '<span class="mini-item__main">' +
            '<span class="mini-item__title">' + esc(title) + '</span>' +
            '<span class="mini-item__meta">' + esc(meta) + '</span>' +
          '</span>' +
          '<span class="badge ' + (ended ? 'badge--ended' : 'badge--ongoing') + '">' + (ended ? '已结束' : '进行中') + '</span>' +
          arrow +
        '</button>';
    }).join('') + '</div>';
  }

  var postsEl = $('#userPosts');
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

  /* ---------- 初始化 ---------- */

  function fail() {
    nameEl.textContent = '用户不存在';
    renderMedalWall([]);
    renderPosts([]);
  }

  function init() {
    if (!userId) { fail(); return; }

    api.getUser(userId).then(function (user) {
      renderIdentity(user);
      return Promise.all([
        api.getUserMedals(userId),
        api.getUserFeeds(userId)
      ]);
    }).then(function (results) {
      renderMedalWall(results[0] || []);
      renderPosts(results[1] || []);
    }).catch(fail);
  }

  init();
})();
