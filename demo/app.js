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

  /* ---------- 3. 卡片与占位入口 ---------- */

  cards.forEach(function (card) {
    function openDetail() {
      showToast('详情页随后产出，先确认首页视觉吧');
    }

    card.addEventListener('click', openDetail);
    card.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openDetail();
      }
    });
  });

  $$('[data-toast]').forEach(function (el) {
    el.addEventListener('click', function () {
      showToast(el.dataset.toast);
    });
  });
})();
