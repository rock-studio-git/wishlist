(function () {
  'use strict';

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };

  var store = window.WishlistStore;
  var account = store ? store.getAccount() : null;

  /* P0 领取校验（PRD 2.1：未领取 → 先到 P0） */
  if (!account) {
    window.location.replace('claim.html');
    return;
  }

  var page = $('#page');
  var feed = $('#feed');
  var feedEnd = $('#feedEnd');
  var empty = $('#empty');
  var toast = $('#toast');

  /* ---------- 工具 ---------- */

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function cardTotal(card) {
    var v = card.votes || {};
    return (v.a || 0) + (v.b || 0) + (v.none || 0);
  }

  function mediaHtml(images) {
    if (!images || !images.length) return '';
    if (images.length === 1) {
      return '<div class="media media--single"><img src="' + esc(images[0].src) + '" alt="' + esc(images[0].alt) + '" width="800" height="600"></div>';
    }
    return '<div class="media media--grid">' + images.map(function (img) {
      return '<img src="' + esc(img.src) + '" alt="' + esc(img.alt) + '" width="300" height="300">';
    }).join('') + '</div>';
  }

  function myCardHtml(card) {
    var ended = card.status === 'ended';
    var tags = (card.tags || []).map(function (tag) { return '<span class="tag">#' + esc(tag) + '</span>'; }).join('');
    var total = cardTotal(card);
    var comments = (card.comments || []).filter(function (c) { return !c.withdrawn; }).length;
    /* 02 v3.6：参与数 icon + 数字 · 评论数 icon + 数字 */
    var meta = window.WishlistIcons ? window.WishlistIcons.meta(total, comments) : (total + ' 人参与 · ' + comments + ' 条评论');
    var bEmpty = !card.b;

    return '' +
      '<article class="card" role="button" tabindex="0" data-id="' + esc(card.id) + '" data-mine="true">' +
        '<header class="card__head">' +
          '<span class="avatar" style="background:var(--color-avatar-' + account.color + ')" aria-hidden="true">' + esc(account.initial) + '</span>' +
          '<div class="card__who">' +
            '<div class="card__line"><span class="card__name">' + esc(account.name) + '</span></div>' +
            '<span class="card__time">' + esc(card.time || '刚刚') + '</span>' +
          '</div>' +
          '<span class="badge ' + (ended ? 'badge--ended' : 'badge--ongoing') + '">' + (ended ? '已结束' : '进行中') + '</span>' +
        '</header>' +
        '<div class="card__well">' +
          (card.title ? '<h3 class="card__title">' + esc(card.title) + '</h3>' : '') +
          mediaHtml(card.images) +
          '<div class="opts">' +
            '<div class="opt opt--a"><span class="opt__badge" aria-hidden="true">A</span><span class="opt__text">' + esc(card.a) + '</span></div>' +
            '<div class="opt opt--b"><span class="opt__badge" aria-hidden="true">B</span><span class="opt__text' + (bEmpty ? ' opt__text--empty' : '') + '">' + esc(bEmpty ? '等评论者补充' : card.b) + '</span></div>' +
          '</div>' +
          (ended ? '<div class="card__note"><strong>已解决</strong><span>· 卡片已结束，仅可查看</span></div>' : '') +
        '</div>' +
        '<footer class="card__foot">' +
          '<span class="card__meta">' + meta + '</span>' +
          '<span class="card__tags">' + tags + '</span>' +
        '</footer>' +
      '</article>';
  }

  /* ---------- 1. 我的卡片置顶（时间线倒序 + P3 新发布） ---------- */

  var myCards = store.getMyCards();
  if (myCards.length) {
    feed.insertAdjacentHTML('afterbegin', myCards.map(myCardHtml).join(''));
  }

  /* 02 v3.6：把静态样本卡的「N 人参与 · N 条评论」文字统一转成 icon + 数字 */
  if (window.WishlistIcons) {
    $$('.card__meta').forEach(function (el) {
      if (el.querySelector('.meta-item')) return; /* 已转换（我的卡片） */
      var m = /(\d+)\s*人参与\s*·\s*(\d+)\s*条评论/.exec(el.textContent || '');
      if (m) el.innerHTML = window.WishlistIcons.meta(m[1], m[2]);
    });
  }

  function updateFeedMeta() {
    var hasCards = $$('.card').some(function (card) { return !card.hidden; });
    feed.classList.toggle('is-hidden', !hasCards);
    feedEnd.hidden = !hasCards;
    empty.classList.toggle('is-show', !hasCards);
  }

  updateFeedMeta();

  /* ---------- 2. Toast（6.10） ---------- */

  var toastTimer = null;

  function showToast(message) {
    if (!message || !toast) return;
    toast.textContent = message;
    toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-show');
    }, 1800);
  }

  /* ---------- 3. 卡片 → P2 卡片详情 ---------- */

  function openDetail(id) {
    window.location.href = 'detail.html?id=' + encodeURIComponent(id || '1');
  }

  feed.addEventListener('click', function (event) {
    var card = event.target.closest ? event.target.closest('.card') : null;
    if (card) openDetail(card.dataset.id);
  });

  feed.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var card = event.target.closest ? event.target.closest('.card') : null;
    if (!card) return;
    event.preventDefault();
    openDetail(card.dataset.id);
  });

  /* ---------- 4. 入口：FAB / 空态按钮 → P3 发布；TabBar ←→ P1 / P4 ---------- */

  var fab = $('#fabPublish');
  if (fab) {
    fab.addEventListener('click', function () {
      window.location.href = 'publish.html';
    });
  }

  var emptyPublish = $('#emptyPublish');
  if (emptyPublish) {
    emptyPublish.addEventListener('click', function () {
      window.location.href = 'publish.html';
    });
  }

  $$('[data-nav]').forEach(function (el) {
    el.addEventListener('click', function () {
      var nav = el.getAttribute('data-nav');
      if (nav === 'me') {
        window.location.href = 'me.html';
      } else if (nav === 'plaza') {
        if (page && page.scrollTo) page.scrollTo({ top: 0, behavior: 'smooth' });
        else if (page) page.scrollTop = 0;
      }
    });
  });

  $$('[data-toast]').forEach(function (el) {
    el.addEventListener('click', function () {
      showToast(el.dataset.toast);
    });
  });

  /* ---------- 5. 跨页提示（发布成功 / 删除卡片等） ---------- */

  var flash = store.takeFlash();
  if (flash) {
    window.setTimeout(function () { showToast(flash); }, 180);
  }
})();
