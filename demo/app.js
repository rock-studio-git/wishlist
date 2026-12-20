(function () {
  'use strict';

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };

  var feed = $('#feed');
  var feedEnd = $('#feedEnd');
  var empty = $('#empty');
  var toast = $('#toast');
  var cards = $$('.card');

  /* ---------- 1. Feed 尾部提示 / 空态（进入即渲染，无骨架屏；首页无标签筛选） ---------- */

  function updateFeedMeta() {
    var hasCards = cards.some(function (card) { return !card.hidden; });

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

  /* ---------- 3. 卡片 → P2 卡片详情（v3.1） ---------- */

  cards.forEach(function (card) {
    function openDetail() {
      var id = card.dataset.id || '1';
      window.location.href = 'detail.html?id=' + encodeURIComponent(id);
    }

    card.addEventListener('click', openDetail);
    card.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openDetail();
      }
    });
  });

  /* ---------- 4. 占位入口（发布 FAB / 我的 Tab / 微信胶囊 / 空态按钮） ---------- */

  $$('[data-toast]').forEach(function (el) {
    el.addEventListener('click', function () {
      showToast(el.dataset.toast);
    });
  });
})();
