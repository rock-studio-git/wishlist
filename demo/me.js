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

  /* ---------- 我的发帖 + 盲盒池 ---------- */

  var cards = store.getMyCards();
  var ongoingCount = cards.filter(function (card) { return card.status === 'ongoing'; }).length;
  var boxCountEl = $('#boxCount');
  boxCountEl.textContent = '×' + ongoingCount;
  boxCountEl.classList.toggle('box-row__count--zero', ongoingCount === 0);
  $('#postCount').textContent = cards.length;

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
