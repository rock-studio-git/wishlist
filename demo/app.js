(function () {
  'use strict';

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };

  var api = window.WishlistApi;
  var account = api.getAccount();

  /* P0 领取校验（PRD 2.1：未领取 → 先到 P0） */
  if (!account) {
    window.location.replace('claim.html');
    return;
  }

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

  function mediaHtml(images) {
    if (!images || !images.length) return '';
    if (images.length === 1) {
      return '<div class="media media--single"><img src="' + esc(images[0].src) + '" alt="' + esc(images[0].alt) + '" width="800" height="600" loading="lazy"></div>';
    }
    return '<div class="media media--grid">' + images.map(function (img) {
      return '<img src="' + esc(img.src) + '" alt="' + esc(img.alt) + '" width="300" height="300" loading="lazy">';
    }).join('') + '</div>';
  }

  function cardHtml(card) {
    var ended = card.status === 'ended';
    var mine = card.owner_id === account.user_id;
    var tags = (card.tags || []).map(function (tag) { return '<span class="tag">#' + esc(tag) + '</span>'; }).join('');
    /* 02 v3.6：参与数 icon + 数字 · 评论数 icon + 数字 */
    var meta = window.WishlistIcons ? window.WishlistIcons.meta(card.vote_count, card.reason_count) : (card.vote_count + ' 人参与 · ' + card.reason_count + ' 条评论');
    var bEmpty = !card.options.b;

    return '' +
      '<article class="card" role="button" tabindex="0" data-id="' + esc(card.id) + '"' + (mine ? ' data-mine="true"' : '') + '>' +
        '<header class="card__head">' +
          '<span class="avatar" style="background:var(--color-avatar-' + card.color + ')" aria-hidden="true">' + esc(card.initial) + '</span>' +
          '<div class="card__who">' +
            '<div class="card__line"><span class="card__name">' + esc(card.author) + '</span></div>' +
            '<span class="card__time">' + esc(card.time || '刚刚') + '</span>' +
          '</div>' +
          '<span class="badge ' + (ended ? 'badge--ended' : 'badge--ongoing') + '">' + (ended ? '已结束' : '进行中') + '</span>' +
        '</header>' +
        '<div class="card__well">' +
          (card.title ? '<h3 class="card__title">' + esc(card.title) + '</h3>' : '') +
          mediaHtml(card.images) +
          '<div class="opts">' +
            '<div class="opt opt--a"><span class="opt__badge" aria-hidden="true">A</span><span class="opt__text">' + esc(card.options.a) + '</span></div>' +
            '<div class="opt opt--b"><span class="opt__badge" aria-hidden="true">B</span><span class="opt__text' + (bEmpty ? ' opt__text--empty' : '') + '">' + esc(bEmpty ? '等评论者补充' : card.options.b) + '</span></div>' +
          '</div>' +
          (ended ? '<div class="card__note"><strong>已解决</strong><span>· 卡片已结束，仅可查看</span></div>' : '') +
        '</div>' +
        '<footer class="card__foot">' +
          '<span class="card__meta">' + meta + '</span>' +
          '<span class="card__tags">' + tags + '</span>' +
        '</footer>' +
      '</article>';
  }

  function updateFeedMeta() {
    var hasCards = $$('.card', feed).length > 0;
    feed.classList.toggle('is-hidden', !hasCards);
    feedEnd.hidden = !hasCards;
    empty.classList.toggle('is-show', !hasCards);
  }

  /* ---------- 加载广场（真实接口） ---------- */

  function renderCards(list) {
    feed.innerHTML = list.map(cardHtml).join('');
    updateFeedMeta();
  }

  api.listFeeds().then(renderCards).catch(function (err) {
    showToast(err.message || '广场加载失败');
    renderCards([]);
  });

  /* ---------- Toast（6.10） ---------- */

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

  /* ---------- 卡片 → P2 卡片详情 ---------- */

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

  /* ---------- 入口：FAB / 空态按钮 → P3 发布；TabBar ←→ P1 / P4 ---------- */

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
        var page = $('#page');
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

  /* ---------- 跨页提示（发布成功 / 删除卡片等） ---------- */

  var flash = api.takeFlash();
  if (flash) {
    window.setTimeout(function () { showToast(flash); }, 180);
  }
})();
