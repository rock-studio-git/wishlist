(function () {
  'use strict';

  /* ============================================================
     P4 我的（主人态，v3.2，02 12.10）
     - 身份卡：当前测试账号（P0 领取结果）
     - 待打赏盲盒池：进行中的我的卡片数（发 1 帖 +1 / 采纳 -1）
     - 勋章墙：占位图（勋章模块暂搁置，02 12.13）
     - 我的发帖：来自本地「我的卡片」，点击进入 P2 主人态
     ============================================================ */

  var store = window.WishlistStore;
  var MEDALS = (window.WishlistMedals && window.WishlistMedals.MEDALS) || [];
  var $ = function (sel) { return document.querySelector(sel); };

  var account = store.getAccount();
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

  /* ---------- 勋章墙（主人态：已点亮 + 空槽 + 收集进度） ---------- */

  function renderMedalWall() {
    var wallEl = $('#medalWall');
    if (!wallEl || !MEDALS.length) return;

    var mine = store.getMyMedals();
    var litCount = 0;

    wallEl.innerHTML = MEDALS.map(function (medal) {
      var count = mine[medal.id] || 0;
      var lit = count >= medal.light_threshold;
      if (lit) litCount += 1;

      var svg = window.WishlistMedals.medalSVG(medal, 52, lit);
      var progress = lit
        ? '<span class="medal-cell__tag is-done">已点亮</span>'
        : '<span class="medal-cell__tag">' + count + '/' + medal.light_threshold + '</span>';

      return '' +
        '<div class="medal-cell' + (lit ? ' is-lit' : '') + '" role="img" aria-label="' + medal.name + (lit ? '（已点亮）' : '（未点亮 ' + count + '/' + medal.light_threshold + '）') + '">' +
          svg +
          '<span class="medal-cell__name">' + esc(medal.name) + '</span>' +
          progress +
        '</div>';
    }).join('');

    $('#litCount').textContent = litCount;
    $('#totalCount').textContent = MEDALS.length;
  }

  renderMedalWall();

  /* ---------- 我的发帖 + 盲盒池 ---------- */

  var cards = store.getMyCards();
  /* v3.3：待打赏盲盒 = 累计发帖数 - 已采纳数（store.getBoxCount，PRD 2.4-G） */
  var boxCount = store.getBoxCount();
  var boxCountEl = $('#boxCount');
  boxCountEl.textContent = '×' + boxCount;
  boxCountEl.classList.toggle('box-row__count--zero', boxCount === 0);
  $('#postCount').textContent = cards.length;

  /* v3.4：待拆盲盒（被采纳后 +1）入口 */
  var pendingCount = store.getPendingBox();
  var pendingEl = $('#pendingBoxCount');
  if (pendingEl) {
    pendingEl.textContent = '×' + pendingCount;
    pendingEl.classList.toggle('box-row__count--zero', pendingCount === 0);
  }
  var openBoxRow = $('#openBoxRow');
  if (openBoxRow) {
    openBoxRow.addEventListener('click', function () {
      window.location.href = 'openbox.html';
    });
  }

  function cardTotal(card) {
    var v = card.votes || {};
    return (v.a || 0) + (v.b || 0) + (v.none || 0);
  }

  function cardCommentCount(card) {
    return (card.comments || []).filter(function (c) { return !c.withdrawn; }).length;
  }

  var arrow = '<svg class="mini-item__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>';

  var postsEl = $('#myPosts');
  if (!cards.length) {
    postsEl.innerHTML = '' +
      '<div class="mini-empty">' +
        '<p class="mini-empty__text">还没发布过卡片</p>' +
        '<button class="btn btn--soft" type="button" id="goPublish">去发布</button>' +
      '</div>';
  } else {
    postsEl.innerHTML = '<div class="mini-list">' + cards.map(function (card) {
      var ended = card.status === 'ended';
      var title = card.title
        ? '<span class="mini-item__title">' + esc(card.title) + '</span>'
        : '<span class="mini-item__title mini-item__title--empty">（未填标题）</span>';
      var meta = cardTotal(card) + ' 人参与 · ' + cardCommentCount(card) + ' 条评论 · ' + (card.time || '');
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
})();
