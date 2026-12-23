(function () {
  'use strict';

  /* ============================================================
     P4 我的（主人态，v3.2 → 第 10 步接真实接口）
     - 身份卡：当前测试账号（P0 领取结果）
     - 待打赏 / 待拆盲盒池：api.getMyBox
     - 勋章墙：api.getMyMedals（含收集进度 / 点亮状态）
     - 我的发帖：api.getUserFeeds(自己)
     ============================================================ */

  var api = window.WishlistApi;
  var $ = function (sel) { return document.querySelector(sel); };

  var account = api.getAccount();
  if (!account) {
    window.location.replace('claim.html');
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

  var avatarEl = $('#meAvatar');
  var nameEl = $('#meName');
  avatarEl.style.background = 'var(--color-avatar-' + account.color + ')';
  avatarEl.textContent = account.initial;
  nameEl.textContent = account.name;

  /* v3.7：卡通盲盒 icon（看齐勋章风格） */
  var boxIconAward = $('#boxIconAward');
  if (boxIconAward && window.WishlistMedals) boxIconAward.innerHTML = window.WishlistMedals.boxSVG(20);
  var boxIconPending = $('#boxIconPending');
  if (boxIconPending && window.WishlistMedals) boxIconPending.innerHTML = window.WishlistMedals.boxSVG(20, 'pink');

  /* ---------- 勋章墙（主人态：已点亮 + 空槽 + 收集进度） ---------- */

  var myMedals = []; // 后端 getMyMedals 结果（含 count / lit / light_threshold）

  function renderMedalWall() {
    var wallEl = $('#medalWall');
    if (!wallEl) return;

    var litCount = 0;
    wallEl.innerHTML = myMedals.map(function (item) {
      var medal = window.WishlistMedals.getMedal(item.medal_id);
      if (!medal) return '';
      var lit = item.lit;
      if (lit) litCount += 1;

      var svg = window.WishlistMedals.medalSVG(medal, 72, lit);
      var progress = lit
        ? '<span class="medal-cell__tag is-done">已点亮</span>'
        : '<span class="medal-cell__tag">' + item.count + '/' + item.light_threshold + '</span>';

      return '' +
        '<div class="medal-cell' + (lit ? ' is-lit' : '') + '" role="button" tabindex="0" data-medal="' + medal.id + '" aria-label="查看勋章 ' + medal.name + ' 详情">' +
          svg +
          '<span class="medal-cell__name">' + esc(medal.name) + '</span>' +
          progress +
        '</div>';
    }).join('');

    var litCountEl = $('#litCount');
    var totalCountEl = $('#totalCount');
    if (litCountEl) litCountEl.textContent = litCount;
    if (totalCountEl) totalCountEl.textContent = myMedals.length;
  }

  /* ---------- P7 勋章详情弹层（主人态：含持有数量 / 阈值 / 点亮状态） ---------- */

  function openMedalDetail(medal) {
    if (!medal) return;
    var item = null;
    myMedals.forEach(function (m) { if (m.medal_id === medal.id) item = m; });
    var count = item ? item.count : 0;
    var threshold = item ? item.light_threshold : medal.light_threshold;
    var lit = item ? item.lit : (count >= threshold);

    $('#medalDialogArt').innerHTML = window.WishlistMedals.medalSVG(medal, 96, lit);
    $('#medalDialogName').textContent = medal.name;

    var rarityEl = $('#medalDialogRarity');
    rarityEl.textContent = '稀有度 · ' + (window.WishlistMedals.RARITY_LABEL[medal.rarity] || medal.rarity);
    rarityEl.style.color = window.WishlistMedals.rarityColor(medal.rarity);

    $('#medalDialogCount').textContent = '×' + count;
    $('#medalDialogThreshold').textContent = count + ' / ' + threshold;

    var statusEl = $('#medalDialogStatus');
    if (lit) {
      statusEl.textContent = '已点亮 · 一经点亮永不失效';
      statusEl.className = 'medal-dialog__status is-lit';
    } else {
      statusEl.textContent = '还差 ' + (threshold - count) + ' 枚点亮';
      statusEl.className = 'medal-dialog__status';
    }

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

  /* ---------- 盲盒池 ---------- */

  function renderBox(box) {
    var boxCount = box.box_count || 0;
    var boxCountEl = $('#boxCount');
    if (boxCountEl) {
      boxCountEl.textContent = '×' + boxCount;
      boxCountEl.classList.toggle('box-row__count--zero', boxCount === 0);
    }

    var pendingCount = box.pending_count || 0;
    var pendingEl = $('#pendingBoxCount');
    if (pendingEl) {
      pendingEl.textContent = '×' + pendingCount;
      pendingEl.classList.toggle('box-row__count--zero', pendingCount === 0);
    }
  }

  var openBoxRow = $('#openBoxRow');
  if (openBoxRow) {
    openBoxRow.addEventListener('click', function () {
      window.location.href = 'openbox.html';
    });
  }

  /* ---------- 我的发帖 ---------- */

  var arrow = '<svg class="mini-item__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>';

  function renderPosts(cards) {
    var postsEl = $('#myPosts');
    var postCountEl = $('#postCount');
    if (postCountEl) postCountEl.textContent = cards.length;

    if (!postsEl) return;
    if (!cards.length) {
      postsEl.innerHTML = '' +
        '<div class="mini-empty">' +
          '<p class="mini-empty__text">还没发布过卡片</p>' +
          '<button class="btn btn--soft" type="button" id="goPublish">去发布</button>' +
        '</div>';
      return;
    }

    postsEl.innerHTML = '<div class="mini-list">' + cards.map(function (card) {
      var ended = card.status === 'ended';
      var title = card.title
        ? '<span class="mini-item__title">' + esc(card.title) + '</span>'
        : '<span class="mini-item__title mini-item__title--empty">（未填标题）</span>';
      var meta = (card.vote_count || 0) + ' 人参与 · ' + (card.reason_count || 0) + ' 条评论 · ' + (card.time || '');
      return '' +
        '<button class="mini-item" type="button" data-id="' + esc(card.id) + '">' +
          '<span class="mini-item__main">' +
            title +
            '<span class="mini-item__meta">' + esc(meta) + '</span>' +
          '</span>' +
          '<span class="badge ' + (ended ? 'badge--ended' : 'badge--ongoing') + '">' + (ended ? '已结束' : '进行中') + '</span>' +
          arrow +
        '</button>';
    }).join('') + '</div>';
  }

  var postsEl = $('#myPosts');
  if (postsEl) {
    postsEl.addEventListener('click', function (event) {
      var target = event.target;
      if (!target.closest) return;
      if (target.closest('#goPublish')) {
        window.location.href = 'publish.html';
        return;
      }
      var item = target.closest('.mini-item');
      if (item) {
        window.location.href = 'detail.html?id=' + encodeURIComponent(item.getAttribute('data-id'));
      }
    });
  }

  /* ---------- TabBar / 胶囊 ---------- */

  document.querySelectorAll('[data-nav]').forEach(function (el) {
    el.addEventListener('click', function () {
      var nav = el.getAttribute('data-nav');
      if (nav === 'index') window.location.href = 'index.html';
    });
  });

  document.querySelectorAll('[data-toast]').forEach(function (el) {
    el.addEventListener('click', function () { showToast(el.dataset.toast); });
  });

  /* ---------- 初始化 ---------- */

  function init() {
    api.getMyMedals().then(function (list) {
      myMedals = list || [];
      renderMedalWall();
    }).catch(function () { renderMedalWall(); });

    api.getMyBox().then(renderBox).catch(function () { renderBox({ box_count: 0, pending_count: 0 }); });

    api.getUserFeeds(account.user_id).then(function (list) {
      renderPosts(list || []);
    }).catch(function () { renderPosts([]); });
  }

  init();
})();
